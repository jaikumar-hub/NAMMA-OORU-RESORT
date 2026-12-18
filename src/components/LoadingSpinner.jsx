import { motion } from 'framer-motion';

export default function LoadingSpinner({ fullScreen = false, label = 'Curating your luxury experience...' }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-4 py-12">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
        className="h-12 w-12 rounded-full border-4 border-[#E7F2ED] border-t-[#0F3D2E] border-r-[#D4AF37]"
      />
      <p className="text-sm font-medium tracking-wide text-[#0F3D2E]">{label}</p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#FAF9F5]/90 backdrop-blur-sm">
        {content}
      </div>
    );
  }

  return content;
}
