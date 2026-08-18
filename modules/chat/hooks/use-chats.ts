import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  createChatWithMessage,
  deleteChat,
  getAllChats,
  getChatById,
} from "../actions";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export const useGetChats = () => {
  return useQuery({
    queryKey: ["chats"],
    queryFn: async () => {
      const res = await getAllChats();
      return res.success ? res.data ?? [] : [];
    },
  });
};

export const useGetChatById = (chatId:string) => {
  return useQuery({
    queryKey: ["chats", chatId],
    queryFn: () => getChatById(chatId),
  });
};

export const useCreateChat = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: createChatWithMessage,
    onSuccess: (res: any) => {
        if(res.success && res.data){
            queryClient.invalidateQueries({queryKey:["chats"]});
            router.push(`/chat/${res.data.id}?autoTrigger=true`)
        }
    },
    onError: (error: Error) => {
      console.error("Create chat error:", error);
      toast.error("Failed to create chat");
    },
  });
};

export const useDeleteChat = (chatId: string | null) => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => {
      if (!chatId) {
        return Promise.resolve({ success: false, message: "Chat not found" });
      }
      return deleteChat(chatId);
    },
    onSuccess: (res) => {
      if (!res.success || !chatId) {
        if (res && !res.success) {
          toast.error(res.message ?? "Failed to delete chat");
        }
        return;
      }

      queryClient.setQueryData(["chats"], (old: { id: string }[] | undefined) =>
        Array.isArray(old) ? old.filter((chat) => chat.id !== chatId) : old,
      );
      queryClient.removeQueries({ queryKey: ["chats", chatId] });
      queryClient.invalidateQueries({ queryKey: ["chats"] });

      if (typeof window !== "undefined" && window.location.pathname.includes(chatId)) {
        router.push("/");
      }
    },
    onError: () => {
      toast.error("Failed to delete chat");
    },
  });
};