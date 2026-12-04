import React from 'react';
import { motion } from 'framer-motion';
import { MaterialCategory } from '../types';

interface CartoonStageProps {
  category: Exclude<MaterialCategory, 'article'>;
  isPlaying: boolean;
  lineIndex: number;
  accentColor: string;
}

export const CartoonStage: React.FC<CartoonStageProps> = ({
  category,
  isPlaying,
  lineIndex,
  accentColor,
}) => {
  const isOdd = lineIndex % 2 === 1;

  // 不同题材的可爱卡通场景配色与主角
  const sceneEmoji =
    category === 'animation'
      ? isOdd
        ? '🦊'
        : '🐰'
      : category === 'variety'
      ? '🎙️'
      : category === 'movie'
      ? '🧑‍🚀'
      : '🦉';

  const partnerEmoji =
    category === 'animation'
      ? '🏫'
      : category === 'variety'
      ? '☕'
      : category === 'movie'
      ? '🌟'
      : '💡';

  return (
    <div className={`absolute inset-0 bg-gradient-to-br ${accentColor} overflow-hidden select-none`}>
      {/* 飘动的卡通云朵 */}
      <motion.div
        animate={{ x: isPlaying ? [0, 35, 0] : 0 }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-6 left-8 text-3xl sm:text-4xl opacity-45"
      >
        ☁️
      </motion.div>
      <motion.div
        animate={{ x: isPlaying ? [0, -30, 0] : 0 }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-10 right-12 text-2xl sm:text-3xl opacity-40"
      >
        ☁️
      </motion.div>

      {/* 地面草坪/舞台地板 */}
      <div className="absolute bottom-0 inset-x-0 h-14 bg-black/15 backdrop-blur-[1px]" />

      {/* 舞台中央卡通互动角色 */}
      <div className="relative h-full flex items-center justify-center gap-6 pb-8">
        {/* 主角：说话时会欢快跳动 + 冒出音符气泡 */}
        <motion.div
          animate={
            isPlaying
              ? { y: [0, -10, 0], rotate: [-3, 3, -3] }
              : { y: 0, rotate: 0 }
          }
          transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
          className="relative"
        >
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-white/90 shadow-lg flex items-center justify-center text-5xl sm:text-6xl border-4 border-white">
            {sceneEmoji}
          </div>
          {isPlaying && (
            <motion.span
              initial={{ opacity: 0, y: 6, scale: 0.7 }}
              animate={{ opacity: [0, 1, 0], y: -22, scale: 1.1 }}
              transition={{ duration: 1.4, repeat: Infinity }}
              className="absolute -top-3 -right-3 text-xl"
            >
              🎵
            </motion.span>
          )}
        </motion.div>

        {/* 对话连接小动画 */}
        <motion.div
          animate={isPlaying ? { scale: [0.9, 1.15, 0.9] } : { scale: 1 }}
          transition={{ duration: 1.2, repeat: Infinity }}
          className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-white/25 backdrop-blur-xs flex items-center justify-center text-3xl sm:text-4xl border-2 border-white/40"
        >
          {partnerEmoji}
        </motion.div>
      </div>
    </div>
  );
};
