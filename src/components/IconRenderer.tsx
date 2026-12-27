import {
  Award,
  BookOpen,
  Briefcase,
  Code2,
  Compass,
  Cpu,
  Database,
  FileText,
  Folder,
  Github,
  Globe,
  GraduationCap,
  Layers,
  Link2,
  Linkedin,
  Mail,
  Send,
  Shield,
  Sparkles,
  Terminal,
  type LucideProps,
} from 'lucide-react';

interface IconRendererProps extends LucideProps {
  name: string;
}

export function IconRenderer({ name, className = 'h-4 w-4', ...props }: IconRendererProps) {
  switch (name.toLowerCase()) {
    case 'github':
      return <Github className={className} {...props} />;
    case 'linkedin':
      return <Linkedin className={className} {...props} />;
    case 'file-text':
      return <FileText className={className} {...props} />;
    case 'code':
      return <Code2 className={className} {...props} />;
    case 'terminal':
      return <Terminal className={className} {...props} />;
    case 'cpu':
      return <Cpu className={className} {...props} />;
    case 'award':
      return <Award className={className} {...props} />;
    case 'graduation-cap':
      return <GraduationCap className={className} {...props} />;
    case 'book-open':
      return <BookOpen className={className} {...props} />;
    case 'layers':
      return <Layers className={className} {...props} />;
    case 'mail':
      return <Mail className={className} {...props} />;
    case 'send':
      return <Send className={className} {...props} />;
    case 'briefcase':
      return <Briefcase className={className} {...props} />;
    case 'database':
      return <Database className={className} {...props} />;
    case 'link':
      return <Link2 className={className} {...props} />;
    case 'compass':
      return <Compass className={className} {...props} />;
    case 'sparkles':
      return <Sparkles className={className} {...props} />;
    case 'shield':
      return <Shield className={className} {...props} />;
    case 'folder':
      return <Folder className={className} {...props} />;
    case 'globe':
    default:
      return <Globe className={className} {...props} />;
  }
}
