import { useMutation, useQueryClient } from "@tanstack/react-query";
import createTaskRelation from "@/fetchers/task-relation/create-task-relation";

import { invalidateRelationTaskProject } from "./invalidate-relation-task-project";

function useCreateTaskRelation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTaskRelation,
    onSuccess: (_, variables) => {
      void invalidateRelationTaskProject(queryClient, variables.sourceTaskId);
      // Queries default to refetchOnMount: false, so a closed but cached end
      // must refetch now or reopening it shows the old relations.
      queryClient.invalidateQueries({
        queryKey: ["task-relations", variables.sourceTaskId],
        refetchType: "all",
      });
      queryClient.invalidateQueries({
        queryKey: ["task-relations", variables.targetTaskId],
        refetchType: "all",
      });
    },
  });
}

export default useCreateTaskRelation;
