import {
  Certification,
  CvTemplate,
  Education,
  Experience,
  Language,
  PersonalInfo,
  Project,
  Reference,
  Skill,
} from '../../../shared/model';


export type Rgb = [number, number, number];


export interface PdfCv {
  personalInfo: PersonalInfo;
  summary: string;
  experiences: Experience[];
  education: Education[];
  skills: Skill[];
  languages: Language[];
  projects: Project[];
  references?: Reference[];
  certifications?: Certification[];
}


export type HeadingStyle = 'bar' | 'rule' | 'plain' | 'pill';


export type HeaderPlacement = 'sidebar' | 'band' | 'flow';


export interface PdfDesign {
  
  layout: 'sidebar' | 'single';
  
  sidebarWidth: number;
  
  pageBg: Rgb;
  
  sidebarBg: Rgb;
  
  mainText: Rgb;
  
  mutedText: Rgb;
  
  headingText: Rgb;
  
  accent: Rgb;
  
  accentAlt: Rgb;
  
  onAccent: Rgb;
  
  font: 'helvetica' | 'times';
  
  headingStyle: HeadingStyle;
  
  header: HeaderPlacement;
  
  flowAlign: 'left' | 'center';
  
  headerBandBg: Rgb;
  
  showPhoto: boolean;
  
  showWebsite: boolean;
  
  nameText: Rgb;
  
  sidebarAccentText?: Rgb;
  
  avatarSize: number;
  
  skillsAsChips: boolean;
  
  labels: {
    profile: string;
    experience: string;
    education: string;
    projects: string;
    skills: string;
    languages: string;
    contact: string;
    website: string;
    
    references?: string;
    
    certifications?: string;
  };
}

const LABELS = {
  profile: 'Perfil',
  experience: 'Experiencia',
  education: 'Educación',
  projects: 'Proyectos',
  skills: 'Habilidades',
  languages: 'Idiomas',
  contact: 'Contacto',
  website: 'Sitio web',
  references: 'Referencias',
  certifications: 'Certificaciones',
};


const SLATE = {
  900: [15, 23, 42] as Rgb,
  800: [30, 41, 59] as Rgb,
  700: [51, 65, 85] as Rgb,
  500: [100, 116, 139] as Rgb,
  400: [148, 163, 184] as Rgb,
  300: [203, 213, 225] as Rgb,
  200: [226, 232, 240] as Rgb,
  100: [241, 245, 249] as Rgb,
};

const INDIGO_600: Rgb = [79, 70, 229];
const BLUE_600: Rgb = [37, 99, 235];
const ORANGE_500: Rgb = [249, 115, 22];
const WHITE: Rgb = [255, 255, 255];


const GOLD_600: Rgb = [217, 119, 6];
const GOLD_700: Rgb = [180, 83, 9];
const GREEN_700: Rgb = [21, 128, 61];
const GREEN_800: Rgb = [22, 101, 52];
const PINK_600: Rgb = [219, 39, 119];
const PINK_700: Rgb = [190, 24, 93];
const BURGUNDY: Rgb = [127, 29, 29];
const TEAL_50: Rgb = [240, 253, 250];
const TEAL_700: Rgb = [15, 118, 110];
const TEAL_800: Rgb = [17, 94, 89];
const TEAL_900: Rgb = [19, 78, 74];
const SKY_700: Rgb = [3, 105, 161];
const SKY_800: Rgb = [7, 89, 133];
const VIOLET_400: Rgb = [167, 139, 250];
const VIOLET_500: Rgb = [139, 92, 246];
const VIOLET_300: Rgb = [196, 181, 253];
const ROSE_300: Rgb = [253, 164, 175];
const ROSE_500: Rgb = [244, 63, 94];
const ORANGE_400: Rgb = [251, 146, 60];
const SLATE_50: Rgb = [248, 250, 252];
const SLATE_100: Rgb = [241, 245, 249];
const INDIGO_950: Rgb = [30, 27, 75];


export const PDF_DESIGNS: Record<CvTemplate, PdfDesign> = {
  modern: {
    layout: 'sidebar',
    sidebarWidth: 70,
    pageBg: WHITE,
    sidebarBg: SLATE[900],
    mainText: SLATE[900],
    mutedText: SLATE[500],
    headingText: SLATE[900],
    accent: INDIGO_600,
    accentAlt: INDIGO_600,
    onAccent: WHITE,
    font: 'helvetica',
    headingStyle: 'bar',
    header: 'sidebar',
    flowAlign: 'left',
    headerBandBg: SLATE[800],
    showPhoto: true,
    showWebsite: false,
    nameText: WHITE,
    avatarSize: 24,
    skillsAsChips: true,
    labels: LABELS,
  },

  classic: {
    layout: 'single',
    sidebarWidth: 0,
    pageBg: WHITE,
    sidebarBg: WHITE,
    mainText: SLATE[800],
    mutedText: SLATE[500],
    headingText: SLATE[900],
    accent: SLATE[900],
    accentAlt: SLATE[900],
    onAccent: WHITE,
    font: 'times',
    headingStyle: 'rule',
    header: 'flow',
    flowAlign: 'center',
    headerBandBg: WHITE,
    showPhoto: false,
    showWebsite: false,
    nameText: SLATE[900],
    avatarSize: 0,
    skillsAsChips: false,
    labels: { ...LABELS, profile: 'Perfil profesional', experience: 'Experiencia profesional' },
  },

  minimal: {
    layout: 'single',
    sidebarWidth: 0,
    pageBg: WHITE,
    sidebarBg: WHITE,
    mainText: SLATE[700],
    mutedText: SLATE[400],
    headingText: SLATE[400],
    accent: SLATE[400],
    accentAlt: SLATE[400],
    onAccent: WHITE,
    font: 'helvetica',
    headingStyle: 'plain',
    header: 'flow',
    flowAlign: 'left',
    headerBandBg: WHITE,
    showPhoto: false,
    showWebsite: false,
    nameText: SLATE[900],
    avatarSize: 0,
    skillsAsChips: false,
    labels: { ...LABELS, profile: '' },
  },

  professional: {
    layout: 'sidebar',
    sidebarWidth: 62,
    pageBg: WHITE,
    sidebarBg: SLATE[200],
    mainText: SLATE[700],
    mutedText: SLATE[500],
    headingText: SLATE[900],
    accent: SLATE[800],
    accentAlt: SLATE[800],
    onAccent: WHITE,
    font: 'helvetica',
    headingStyle: 'plain',
    header: 'band',
    flowAlign: 'left',
    headerBandBg: SLATE[800],
    showPhoto: true,
    showWebsite: false,
    nameText: WHITE,
    avatarSize: 30,
    skillsAsChips: false,
    labels: LABELS,
  },

  geometric: {
    layout: 'sidebar',
    sidebarWidth: 68,
    pageBg: SLATE[800],
    sidebarBg: SLATE[800],
    mainText: SLATE[100],
    mutedText: [147, 197, 253],
    headingText: WHITE,
    accent: BLUE_600,
    accentAlt: ORANGE_500,
    onAccent: WHITE,
    font: 'helvetica',
    headingStyle: 'pill',
    header: 'flow',
    flowAlign: 'left',
    headerBandBg: SLATE[800],
    showPhoto: true,
    showWebsite: true,
    nameText: WHITE,
    avatarSize: 30,
    skillsAsChips: false,
    labels: { ...LABELS, profile: 'Sobre mí' },
  },

  golden: {
    layout: 'single',
    sidebarWidth: 0,
    pageBg: WHITE,
    sidebarBg: WHITE,
    mainText: SLATE[800],
    mutedText: SLATE[500],
    headingText: GOLD_700,
    accent: GOLD_600,
    accentAlt: GOLD_600,
    onAccent: WHITE,
    font: 'times',
    headingStyle: 'rule',
    header: 'flow',
    flowAlign: 'center',
    headerBandBg: WHITE,
    showPhoto: false,
    showWebsite: false,
    nameText: SLATE[900],
    avatarSize: 0,
    skillsAsChips: false,
    labels: { ...LABELS, profile: 'Perfil profesional' },
  },

  forest: {
    layout: 'single',
    sidebarWidth: 0,
    pageBg: WHITE,
    sidebarBg: WHITE,
    mainText: SLATE[700],
    mutedText: SLATE[500],
    headingText: GREEN_800,
    accent: GREEN_700,
    accentAlt: GREEN_700,
    onAccent: WHITE,
    font: 'helvetica',
    headingStyle: 'bar',
    header: 'flow',
    flowAlign: 'left',
    headerBandBg: WHITE,
    showPhoto: false,
    showWebsite: false,
    nameText: SLATE[900],
    avatarSize: 0,
    skillsAsChips: false,
    labels: LABELS,
  },

  nordic: {
    layout: 'single',
    sidebarWidth: 0,
    pageBg: WHITE,
    sidebarBg: WHITE,
    mainText: SLATE[700],
    mutedText: SLATE[400],
    headingText: SLATE[500],
    accent: SLATE[400],
    accentAlt: SLATE[400],
    onAccent: WHITE,
    font: 'helvetica',
    headingStyle: 'plain',
    header: 'flow',
    flowAlign: 'center',
    headerBandBg: WHITE,
    showPhoto: false,
    showWebsite: false,
    nameText: SLATE[900],
    avatarSize: 0,
    skillsAsChips: false,
    labels: { ...LABELS, profile: '' },
  },

  editorial: {
    layout: 'single',
    sidebarWidth: 0,
    pageBg: WHITE,
    sidebarBg: WHITE,
    mainText: SLATE[700],
    mutedText: SLATE[500],
    headingText: PINK_700,
    accent: PINK_700,
    accentAlt: PINK_600,
    onAccent: WHITE,
    font: 'times',
    headingStyle: 'rule',
    header: 'flow',
    flowAlign: 'left',
    headerBandBg: WHITE,
    showPhoto: false,
    showWebsite: false,
    nameText: SLATE[900],
    avatarSize: 0,
    skillsAsChips: false,
    labels: LABELS,
  },

  burgundy: {
    layout: 'single',
    sidebarWidth: 0,
    pageBg: WHITE,
    sidebarBg: WHITE,
    mainText: SLATE[800],
    mutedText: SLATE[500],
    headingText: BURGUNDY,
    accent: BURGUNDY,
    accentAlt: BURGUNDY,
    onAccent: WHITE,
    font: 'times',
    headingStyle: 'bar',
    header: 'flow',
    flowAlign: 'left',
    headerBandBg: WHITE,
    showPhoto: false,
    showWebsite: false,
    nameText: BURGUNDY,
    avatarSize: 0,
    skillsAsChips: false,
    labels: LABELS,
  },

  ocean: {
    layout: 'sidebar',
    sidebarWidth: 62,
    pageBg: WHITE,
    sidebarBg: TEAL_50,
    mainText: SLATE[700],
    mutedText: SLATE[500],
    headingText: TEAL_800,
    accent: TEAL_700,
    accentAlt: TEAL_700,
    onAccent: WHITE,
    font: 'helvetica',
    headingStyle: 'bar',
    header: 'sidebar',
    flowAlign: 'left',
    headerBandBg: WHITE,
    showPhoto: true,
    showWebsite: false,
    nameText: SLATE[900],
    sidebarAccentText: TEAL_700,
    avatarSize: 28,
    skillsAsChips: false,
    labels: LABELS,
  },

  azure: {
    layout: 'single',
    sidebarWidth: 0,
    pageBg: WHITE,
    sidebarBg: WHITE,
    mainText: SLATE[700],
    mutedText: SLATE[500],
    headingText: SKY_800,
    accent: [2, 132, 199],
    accentAlt: SKY_700,
    onAccent: WHITE,
    font: 'helvetica',
    headingStyle: 'plain',
    header: 'band',
    flowAlign: 'left',
    headerBandBg: SKY_700,
    showPhoto: false,
    showWebsite: false,
    nameText: WHITE,
    avatarSize: 0,
    skillsAsChips: false,
    labels: LABELS,
  },

  midnight: {
    layout: 'sidebar',
    sidebarWidth: 68,
    pageBg: WHITE,
    sidebarBg: INDIGO_950,
    mainText: SLATE[700],
    mutedText: SLATE[500],
    headingText: SLATE[900],
    accent: VIOLET_500,
    accentAlt: VIOLET_400,
    onAccent: WHITE,
    font: 'helvetica',
    headingStyle: 'pill',
    header: 'sidebar',
    flowAlign: 'left',
    headerBandBg: INDIGO_950,
    showPhoto: true,
    showWebsite: true,
    nameText: WHITE,
    sidebarAccentText: VIOLET_300,
    avatarSize: 28,
    skillsAsChips: true,
    labels: LABELS,
  },

  tropical: {
    layout: 'sidebar',
    sidebarWidth: 68,
    pageBg: WHITE,
    sidebarBg: TEAL_900,
    mainText: SLATE[700],
    mutedText: SLATE[500],
    headingText: SLATE[900],
    accent: ROSE_500,
    accentAlt: ORANGE_400,
    onAccent: WHITE,
    font: 'helvetica',
    headingStyle: 'pill',
    header: 'sidebar',
    flowAlign: 'left',
    headerBandBg: TEAL_900,
    showPhoto: true,
    showWebsite: true,
    nameText: WHITE,
    sidebarAccentText: ROSE_300,
    avatarSize: 28,
    skillsAsChips: true,
    labels: LABELS,
  },

  corporate: {
    layout: 'sidebar',
    sidebarWidth: 62,
    pageBg: WHITE,
    sidebarBg: SLATE_100,
    mainText: SLATE[700],
    mutedText: SLATE[500],
    headingText: SLATE[800],
    accent: GOLD_700,
    accentAlt: GOLD_600,
    onAccent: WHITE,
    font: 'helvetica',
    headingStyle: 'plain',
    header: 'band',
    flowAlign: 'left',
    headerBandBg: SLATE[800],
    showPhoto: true,
    showWebsite: false,
    nameText: WHITE,
    avatarSize: 30,
    skillsAsChips: false,
    labels: LABELS,
  },
};


export function pdfDesignFor(template: CvTemplate): PdfDesign | null {
  return PDF_DESIGNS[template] ?? null;
}
