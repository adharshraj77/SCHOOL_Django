import { motion } from 'framer-motion';
import { Construction } from 'lucide-react';

interface Props {
  title: string;
  description?: string;
}

export default function ComingSoonPage({ title, description }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center min-h-[60vh] text-center"
    >
      <div className="w-20 h-20 rounded-2xl bg-surface-3 flex items-center justify-center mb-6 float-animation">
        <Construction size={36} className="text-text-muted" />
      </div>
      <h2 className="text-xl font-bold text-text-primary mb-2">{title}</h2>
      <p className="text-text-secondary text-sm max-w-md">
        {description || 'This section is being built. Check back soon for updates!'}
      </p>
    </motion.div>
  );
}
