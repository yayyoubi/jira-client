import { Button } from '#/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '#/components/ui/form'
import { Input } from '#/components/ui/input'
import useCreateWorkspace from '#/hooks/mutations/workspace/use-create-workspace'
import { authClient } from '#/lib/auth-client'
import { toast } from '#/lib/toast'
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema'
import { useQueryClient } from '@tanstack/react-query'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { CheckCircle2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import z from 'zod'

export const Route = createFileRoute('/_layout/_authenticated/onboarding')({
  component: RouteComponent,
})

export type WorkspaceFormValues = {
  name: string,
  description?: string
}

type OnboardingSteps = 'workspace' | 'success'

function RouteComponent() {
  const [step, setStep] = useState<OnboardingSteps>('workspace')
  const [createdWorkspaceName, setcreatedWorkspaceName] = useState("")
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { mutateAsync: createdWorkspace, isPending } = useCreateWorkspace()
  const { data: session } = authClient.useSession()
  const workspaceSchema = useMemo(() =>
    z.object({
      name: z.string().min(1, "Workspace name is required"),
      description: z.string().optional()
    }), [])

  const form = useForm<WorkspaceFormValues>({
    resolver: standardSchemaResolver(workspaceSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const onSubmit = async (data: WorkspaceFormValues) => {
    try {
      const workspace = await createdWorkspace({
        name: data.name.trim(),
        description: data.description?.trim() || "",
        userId: session?.user.id

      })
      await queryClient.invalidateQueries({ queryKey: ["workspaces"] })

      await authClient.organization.setActive({
        organizationId: workspace.id
      })
      setcreatedWorkspaceName(data.name)
      toast.success("Workspace created")
      setStep("success")

      setTimeout(() => {
        navigate({
          to : "/dashboard/workspace/$workspaceId",
          params : {workspaceId : workspace.id},
          replace : true
        })
      }, 1500 )

    } catch (error) {
      console.log("error", error)
    }
  }

  const renderSuccessStep = () => (
    <div className="w-full max-w-sm mx-auto">

      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 bg-success/12 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="h-6 w-6 text-success-foreground" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl font-semibold text-foreground">
              {"Your workspace is ready"}
            </h1>
            <p className="text-muted-foreground text-sm">
              Redirecting to <strong>{createdWorkspaceName}</strong>...
            </p>
          </div>

          <div className="w-6 h-6 mx-auto">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-border border-t-foreground" />
          </div>
        </div>
      </div>
    </div>
  );
  const renderWorkspaceStep = () => (
    <div className='w-full max-w-sm mw-auto'>
      <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
        <div className="text-center mb-6">
          <h1 className="text-xl font-semibold text-foreground mb-2">
            {"Create your workspace"}
          </h1>
          <p className="text-muted-foreground text-sm">
            {
              "Create a workspace to organize your projects and collaborate with your team."
            }
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            <div className="space-y-3">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">
                      {"Workspace name"}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={"Enter workspace name"}
                        autoFocus
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-muted-foreground">
                      {"Description (optional)"}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={"Describe your workspace"}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" disabled={isPending} className="w-full mt-4">
              {isPending ? "Creating..." : "Create workspace"}
            </Button>
          </form>
        </Form>
      </div>

    </div>
  )
  return (
    <div className='min-h-screen w-full bg-background flex flex-col items-center justify-center p-4'>

      {
        step === "workspace" ? renderWorkspaceStep() : renderSuccessStep()
      }
    </div>
  )
}
