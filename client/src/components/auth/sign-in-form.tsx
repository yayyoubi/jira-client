import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "../ui/form";
import { Input } from "../ui/input";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "../ui/button";
import { authClient } from "#/lib/auth-client";
import { toast } from "#/lib/toast";

type SignInFormValues = {
    email: string,
    password: string,
}

const signInSchema = z.object({
    email: z.email(),
    password: z.string()
})
type SignInFormProps = {
    onSuccess?: () => void
}
export function SignInForm({ onSuccess }: SignInFormProps) {
    const [showPassword, setShowPassword] = useState(false)
    const [isPending, setIsPending] = useState(false)
    const form = useForm<SignInFormValues>({
        resolver: standardSchemaResolver(signInSchema),
        defaultValues: {
            email: "",
            password: ""
        }
    })
    const onSubmit = async (data: SignInFormValues) => {
        setIsPending(true)

        try {
            const result = await authClient.signIn.email({
                email: data.email,
                password: data.password
            })

            if (result.error) {
                // Add toast
                toast.error(result.error.message || "Failed to sign in")
                return
            }
            // Add toast 
            toast.success("Sign in successfully")


            setTimeout(() => {
                onSuccess?.()
            }, 500)

        } catch (error) {

            toast.success("Failed to sign in")
        } finally {
            setIsPending(false)

        }




    }
    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">


                <div className="space-y-3">
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-sm font-medium">
                                    Email
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="me@example.com"
                                        type="email"
                                        {...field} />
                                </FormControl>
                                <FormMessage />

                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-sm font-medium">
                                    Password
                                </FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <Input
                                            placeholder="••••••••"
                                            type={showPassword ? "text" : "password"}
                                            {...field} />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                        >
                                            {
                                                showPassword ? <EyeOff size={16} /> : <Eye size={16} />
                                            }

                                        </button>
                                    </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />


                </div>
                <Button

                    type="submit"

                    disabled={isPending}
                    size="sm"
                    className="w-full mt-4"

                >
                    {isPending ? "Signing in ..." : "Sign in"}

                </Button>
            </form>
        </Form>


    )
}