import { motion } from 'framer-motion';

export default function SplashScreen({ name }) {
  return (
    <motion.div
      className="fixed inset-0 z-[100] bg-paper flex flex-col items-center justify-center"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
    >
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="flex flex-col items-center"
      >
        <motion.div
          className="h-16 w-16 rounded-2xl bg-accent flex items-center justify-center mb-5"
          animate={{ rotate: [0, 8, -8, 0] }}
          transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 0.6 }}
        >
          <span className="text-white font-display text-2xl">A</span>
        </motion.div>

        <motion.h1
          className="font-display text-2xl text-ink mb-2"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          AttendanceOS
        </motion.h1>

        <motion.p
          className="text-ink-muted text-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          {name ? `Welcome back, ${name}` : 'Getting things ready…'}
        </motion.p>

        <motion.div
          className="mt-6 flex gap-1.5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-accent"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}