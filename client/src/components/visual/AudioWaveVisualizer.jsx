import { motion } from 'framer-motion';

export const AudioWaveVisualizer = ({ isSpeaking = true }) => {
  const bars = [16, 28, 42, 22, 50, 32, 18, 46, 24, 38, 14, 30];

  return (
    <div className="flex items-center justify-center gap-1 h-12 px-4 select-none">
      {bars.map((height, i) => (
        <motion.div
          key={i}
          className="w-1 rounded-full bg-gradient-to-t from-indigo-600 via-indigo-500 to-violet-400 dark:from-indigo-400 dark:to-violet-300"
          animate={
            isSpeaking
              ? {
                  height: [8, height, 12, height * 0.8, 8],
                  opacity: [0.5, 1, 0.6, 1, 0.5],
                }
              : { height: 6, opacity: 0.3 }
          }
          transition={{
            duration: 1.2,
            repeat: Infinity,
            delay: (i % 4) * 0.15,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
};

export default AudioWaveVisualizer;
