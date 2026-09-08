const fs = require('fs');
let code = fs.readFileSync('src/components/OverviewView.tsx', 'utf8');
code = code.replace("import { Activity, Clock, Database as DatabaseIcon, FileDigit, Gauge, Lock, Settings, Server, Cpu } from 'lucide-react';", "import { Activity, Clock, Database as DatabaseIcon, Database, FileDigit, Gauge, Lock, Settings, Server, Cpu } from 'lucide-react';");
// Let's check what lucide-react imports look like
