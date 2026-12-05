import { motion } from 'motion/react';

export function AuroraBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none bg-[#F4F6F8]"
    >
      {/* Lapisan gradien lembut dasar */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 80% at 12% 8%, rgba(175, 196, 216, 0.36) 0%, rgba(232, 237, 242, 0.25) 45%, rgba(244, 246, 248, 0.96) 100%)',
        }}
      />

      {/* Aurora 1: Soft Blue */}
      <motion.div
        className="aurora-motion absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full opacity-55 blur-[96px]"
        style={{
          background:
            'radial-gradient(circle, rgba(175,196,216,0.75) 0%, rgba(143,169,196,0.28) 60%, transparent 100%)',
        }}
        animate={{
          x: [0, 48, -16, 0],
          y: [0, 32, 12, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Aurora 2: Dusty Blue & Mist Grey */}
      <motion.div
        className="aurora-motion absolute top-[20%] -right-32 w-[560px] h-[560px] rounded-full opacity-45 blur-[110px]"
        style={{
          background:
            'radial-gradient(circle, rgba(143,169,196,0.55) 0%, rgba(232,237,242,0.5) 58%, transparent 100%)',
        }}
        animate={{
          x: [0, -52, 20, 0],
          y: [0, -28, 36, 0],
          scale: [1, 0.94, 1.07, 1],
        }}
        transition={{
          duration: 26,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />

      {/* Aurora 3: Pure White + Soft Blue Accent */}
      <motion.div
        className="aurora-motion absolute -bottom-40 left-[28%] w-[620px] h-[440px] rounded-full opacity-50 blur-[100px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(175,196,216,0.35) 55%, transparent 100%)',
        }}
        animate={{
          x: [0, 36, -32, 0],
          y: [0, -24, 18, 0],
        }}
        transition={{
          duration: 28,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
    </div>
  );
}
