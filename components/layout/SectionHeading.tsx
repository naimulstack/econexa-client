
import { motion } from "framer-motion";

interface Props {
  eyebrow: string;
  title: string;
  description: string;
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="mx-auto mb-12 max-w-2xl text-center"
    >
      <p className="mb-3 text-sm font-bold uppercase tracking-widest text-green-600 dark:text-green-400">
        {eyebrow}
      </p>

      <h2 className="text-3xl font-extrabold text-[#14532D] dark:text-green-50 sm:text-4xl">
        {title}
      </h2>

      <p className="mt-4 leading-7 text-slate-600 dark:text-slate-400">
        {description}
      </p>
    </motion.div>
  );
}
