import { AuthLayout } from '#/components/auth/layout'
import { SignInForm } from '#/components/auth/sign-in-form'
import { AuthToggle } from '#/components/auth/toggle'
import { createFileRoute, useNavigate, useSearch } from '@tanstack/react-router'
import { z } from "zod"


const signInSearchSchema = z.object({
  invitationId: z.string().optional(),
  redirect: z.string().optional()
})
export const Route = createFileRoute('/auth/sign-in')({
  component: SignIn,
  validateSearch: signInSearchSchema
})

function SignIn() {
  const search = useSearch({ from: "/auth/sign-in" })
  const navigate = useNavigate()

  const handleSuccess = () => {
    navigate({
      to: "/dashboard"
    })
  }


  return (
    <AuthLayout
      title='Welcome back'
      subtitle={
        search.invitationId ? "Sign in to accept your invitation" :
          "Enter your credentials to access your workspace"
      }

    >

      {/* Sign in form */}
      <SignInForm onSuccess={handleSuccess} />

      {/* AuthToggle button  */}
      <AuthToggle
        message="Don't have an account ? "
        linkText='Create account'
        linkTo="/auth/sign-up"

      />

    </AuthLayout>
  )
}
