const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Undo bad replace
code = code.replace(
  "import {\n  Lightbulb, motion, AnimatePresence } from 'motion/react';",
  "import { motion, AnimatePresence } from 'motion/react';"
);
code = code.replace(
  "import { motion, AnimatePresence } from 'motion/react';",
  "import { motion, AnimatePresence } from 'motion/react';\nimport { Lightbulb } from 'lucide-react';"
);

fs.writeFileSync('src/App.tsx', code);
