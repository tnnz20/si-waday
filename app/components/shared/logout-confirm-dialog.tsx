import { Form } from 'react-router';

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

import { LogOut } from 'lucide-react';

export interface LogoutConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LogoutConfirmDialog({ open, onOpenChange }: LogoutConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="border-warm-200 rounded-3xl bg-white p-6 shadow-2xl sm:max-w-md">
        <AlertDialogHeader className="space-y-2 text-center sm:text-left">
          <AlertDialogTitle className="text-darknavy-900 text-lg font-black">
            Konfirmasi Keluar dari Sistem
          </AlertDialogTitle>
          <AlertDialogDescription className="text-xs text-slate-500 sm:text-sm">
            Apakah Anda yakin ingin mengakhiri sesi aktif ini? Anda harus memasukkan kredensial akun
            kembali untuk mengakses dashboard Si Wadai.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <AlertDialogCancel className="border-warm-200 rounded-xl text-xs font-bold sm:text-sm">
            Batal
          </AlertDialogCancel>
          <Form method="post" action="/auth/logout">
            <Button
              type="submit"
              variant="destructive"
              className="w-full rounded-xl bg-red-600 text-xs font-bold text-white hover:bg-red-700 sm:w-auto sm:text-sm"
            >
              <LogOut className="mr-1.5 h-4 w-4" />
              Ya, Keluar
            </Button>
          </Form>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
