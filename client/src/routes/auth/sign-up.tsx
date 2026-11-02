import { AuthLayout } from '#/components/auth/layout'
import { SignUpForm } from '#/components/auth/sign-up-form'
import { AuthToggle } from '#/components/auth/toggle'
import { createFileRoute, useSearch } from '@tanstack/react-router'
import z from 'zod'

const signUnSearchSchema = z.object({
  invitationId: z.string().optional(),
  redirect: z.string().optional()
})

export const Route = createFileRoute('/auth/sign-up')({
  component: SignUp,
  validateSearch: signUnSearchSchema
})


function SignUp() {
  const search = useSearch({ from: "/auth/sign-up" })





  return (
    <AuthLayout
      title='Create Account'
      subtitle={
        search.invitationId ? "Create an account to accept your invitation" :
          "Get started with your workspace"
      }

    >

      {/* Sign in form */}
      <SignUpForm />

      {/* AuthToggle button  */}
      <AuthToggle
        message="Already have an account ? "
        linkText='Sign in'
        linkTo="/auth/sign-in"

      />

    </AuthLayout>
  )
}
