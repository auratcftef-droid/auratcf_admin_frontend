"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircle, ArrowLeft, Home } from "lucide-react"
import { Button } from "@/components/ui/button"
import AuraLogo from "@/components/shared/utils/aura-logo"
import { motion } from "framer-motion"

export default function NotFound() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md text-center space-y-8"
      >
        <div className="flex justify-center">
          <AuraLogo className="h-12 w-auto" />
        </div>

        <div className="relative">
          <h1 className="text-9xl font-extrabold text-slate-200 dark:text-slate-900 leading-none">
            404
          </h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-[hsl(var(--background))] dark:bg-slate-950 p-4 rounded-full shadow-lg">
              <AlertCircle className="w-12 h-12 text-[hsl(var(--primary))]" />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Page non trouvée / Page Not Found
          </h2>
          <p className="text-slate-500 dark:text-slate-400">
            Désolé, la page que vous recherchez n&apos;existe pas ou a été déplacée.
            <br />
            Sorry, the page you are looking for doesn&apos;t exist or has been moved.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
          <Button 
            variant="outline" 
            onClick={() => router.back()}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour / Go Back
          </Button>
          <Button asChild className="bg-[hsl(var(--primary))] hover:bg-blue-700 text-white flex items-center gap-2">
            <Link href="/">
              <Home className="w-4 h-4" />
              Accueil / Home
            </Link>
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
