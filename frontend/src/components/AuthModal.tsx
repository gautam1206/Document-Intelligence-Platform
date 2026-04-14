'use client'

import { useState } from 'react'
import type { ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Mail, User, X, MessageSquare } from 'lucide-react'
import { useAuthStore } from '@/src/store/useAuthStore'
import { Button } from '@/src/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/components/ui/card'
import { Input } from '@/src/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/src/components/ui/tabs'

export default function AuthModal() {
  const [open, setOpen] = useState(true)
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({ email: '', password: '', name: '' })

  const { login, register, loading } = useAuthStore()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (activeTab === 'login') {
      await login(formData.email, formData.password)
    } else {
      await register(formData.email, formData.password, formData.name)
    }
    router.refresh()
  }

  if (!open) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button onClick={() => setOpen(true)} className="rounded-full shadow-lg hover:scale-105 transition-transform">
          <MessageSquare className="h-4 w-4 mr-2" />
          Open Login
        </Button>
      </div>
    )
  }

  return (
    <div id="auth-modal" className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md glow">
        <CardHeader className="space-y-1">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md p-1 text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              aria-label="Close auth modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <CardTitle className="text-2xl text-center">{activeTab === 'login' ? 'Welcome back' : 'Create account'}</CardTitle>
          <CardDescription className="text-center">
            {activeTab === 'login' ? 'Sign in to your account' : 'Enter your details to get started'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={(value: string) => setActiveTab(value as 'login' | 'register')}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="register">Register</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="mt-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <Field label="Email" icon={<Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />}>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    className="pl-10"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </Field>
                <PasswordField
                  value={formData.password}
                  showPassword={showPassword}
                  onToggle={() => setShowPassword((prev) => !prev)}
                  onChange={(value) => setFormData({ ...formData, password: value })}
                />
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign in'}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register" className="mt-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <Field label="Name" icon={<User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />}>
                  <Input
                    type="text"
                    placeholder="John Doe"
                    className="pl-10"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </Field>
                <Field label="Email" icon={<Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />}>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    className="pl-10"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </Field>
                <PasswordField
                  value={formData.password}
                  showPassword={showPassword}
                  onToggle={() => setShowPassword((prev) => !prev)}
                  onChange={(value) => setFormData({ ...formData, password: value })}
                />
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Signing up...' : 'Sign up'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

function Field({ label, icon, children }: { label: string; icon: ReactNode; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">{label}</label>
      <div className="relative">
        {icon}
        {children}
      </div>
    </div>
  )
}

function PasswordField({
  value,
  showPassword,
  onToggle,
  onChange,
}: {
  value: string
  showPassword: boolean
  onToggle: () => void
  onChange: (value: string) => void
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium">Password</label>
      <div className="relative">
        <Input
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          className="pr-10"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
        />
        <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2" onClick={onToggle}>
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  )
}
