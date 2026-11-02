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
import { useNavigate } from "@tanstack/react-router";

type SignUpFormValues = {
    name: string,
    email: string,
    password: string,
}

const signUpSchema = z.object({
    name: z.string(),
    email: z.email(),
    password: z.string()
})

export function SignUpForm() {
    const [showPassword, setShowPassword] = useState(false)
    const [isPending, setIsPending] = useState(false)
    const navigate = useNavigate()
    const form = useForm<SignUpFormValues>({
        resolver: standardSchemaResolver(signUpSchema),
        defaultValues: {
            name: "",
            email: "",
            password: ""
        }
    })
    const onSubmit = async (data: SignUpFormValues) => {
        setIsPending(true)

        try {
            const result = await authClient.signUp.email({
                name: data.name,
                email: data.email,
                password: data.password
            })

            if (result.error) {
                // Add toast
                toast.error(result.error.message || "Failed to sign up")
                return
            }
            // Add toast 
            toast.success("Account created successfully")

            // TODO : redirect to accept page 

            navigate({
                to: "/dashboard"
            })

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
                        name="name"
                        render={({ field, fieldState }) => (
                            <FormItem>
                                <FormLabel className="text-sm font-medium">
                                    Full name
                                </FormLabel>
                                <FormControl>
                                    <Input
                                        placeholder="John Doe"
                                        type="text"
                                        {...field} />
                                </FormControl>
                                <FormMessage   >{fieldState.error?.message}</FormMessage>

                            </FormItem>
                        )}
                    />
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