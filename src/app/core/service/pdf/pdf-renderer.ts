import { jsPDF } from 'jspdf';
import {
  Certification,
  Education,
  Experience,
  Language,
  PersonalInfo,
  Project,
  Reference,
  Skill,
} from '../../../shared/model';
import { formatMonth, formatPeriod } from '../../utils/date-format';
import { HeadingStyle, PdfCv, PdfDesign, Rgb } from './pdf-design';

export type { PdfCv };


const PAGE_H = 297;

const PAGE_W = 210;


export class PdfRenderer {
  private readonly doc: jsPDF;
  private readonly design: PdfDesign;

  
  private y = 0;
  
  private mainX = 0;
  
  private mainW = 0;
  
  private lineHeight = 5;

  constructor(design: PdfDesign) {
    this.design = design;
    this.doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    this.doc.setProperties({
      title: 'Hoja de vida',
      subject: 'Hoja de vida',
      creator: 'Hermes CV',
    });
  }

  
  render(cv: PdfCv): jsPDF {
    this.drawPageBackground();

    if (this.design.layout === 'sidebar') {
      this.mainX = this.design.sidebarWidth + 12;
      this.mainW = PAGE_W - this.mainX - 16;
      this.drawSidebar(cv);
    } else {
      this.mainX = 20;
      this.mainW = PAGE_W - 40;
    }

    
    
    this.y = 20;

    if (this.design.header === 'band') {
      this.drawHeaderBand(cv);
    } else if (this.design.header === 'flow') {
      this.drawFlowHeader(cv);
    }

    this.drawMainContent(cv);

    return this.doc;
  }

  
  
  

  
  private drawPageBackground(): void {
    this.doc.setFillColor(...this.design.pageBg);
    this.doc.rect(0, 0, PAGE_W, PAGE_H, 'F');

    if (this.design.layout === 'sidebar') {
      this.doc.setFillColor(...this.design.sidebarBg);
      this.doc.rect(0, 0, this.design.sidebarWidth, PAGE_H, 'F');
    }
  }

  
  private newPage(): void {
    this.doc.addPage();
    this.drawPageBackground();
    this.y = 16;
  }

  
  private ensure(height: number): void {
    if (this.y + height > PAGE_H - 14) this.newPage();
  }

  
  
  

  private useFont(
    size: number,
    style: 'normal' | 'bold' | 'italic' = 'normal',
    color?: Rgb,
    charSpace = 0,
  ): void {
    this.doc.setFont(this.design.font, style);
    this.doc.setFontSize(size);
    this.doc.setTextColor(...(color ?? this.design.mainText));
    this.doc.setCharSpace(charSpace);
    this.lineHeight = size * 0.3528 * 1.32; 
  }

  
  private write(
    text: string,
    x: number,
    y: number,
    align: 'left' | 'center' | 'right' = 'left',
  ): number {
    if (!text) return y;
    this.doc.text(text, x, y, { align });
    return y + this.lineHeight;
  }

  
  private paragraph(text: string, x: number, y: number, width: number): number {
    const limpio = (text ?? '').trim();
    if (!limpio) return y;
    const lines = this.doc.splitTextToSize(limpio, width) as string[];
    let cursor = y;
    for (const line of lines) {
      if (cursor + this.lineHeight > PAGE_H - 14) {
        this.newPage();
        cursor = this.y;
      }
      this.doc.text(line, x, cursor);
      cursor += this.lineHeight;
    }
    this.y = cursor;
    return cursor;
  }

  
  
  

  private drawSidebar(cv: PdfCv): void {
    const x = 10;
    const w = this.design.sidebarWidth - 20;
    const center = this.design.sidebarWidth / 2;
    let y = 18;

    
    if (this.design.showPhoto) {
      y = this.drawAvatar(cv, center, y, this.design.avatarSize);
      y += 6;
    }

    
    if (this.design.header === 'sidebar') {
      this.useFont(17, 'bold', this.design.nameText, 0.2);
      y = this.centered(this.fullName(cv), center, y, w);
      if (cv.personalInfo.profession) {
        this.useFont(9.5, 'normal', this.design.sidebarAccentText ?? [129, 140, 248], 0.3);
        y = this.centered(cv.personalInfo.profession, center, y, w);
      }
      y += 4;
    }

    
    const contacto = this.contactLines(cv);
    if (contacto.length && y < PAGE_H - 30) {
      y = this.sidebarHeading(this.design.labels.contact, x, y, w);
      for (const linea of contacto) {
        const tono: Rgb =
          this.design.layout === 'sidebar' && this.design.sidebarBg[0] < 80
            ? [203, 213, 225]
            : this.design.mutedText;
        this.useFont(8, 'normal', tono);
        y = this.write(linea, x, y);
        y += 0.6;
      }
      y += 5;
    }

    
    if (cv.skills.length && y < PAGE_H - 30) {
      y = this.sidebarHeading(this.design.labels.skills, x, y, w);
      if (this.design.skillsAsChips) {
        y = this.drawChips(cv.skills, x, y, w);
      } else {
        for (const skill of cv.skills) {
          this.useFont(8, 'normal', this.design.mutedText);
          const nombre = skill.name;
          const extra = skill.category ? ` · ${skill.category}` : '';
          this.doc.text(nombre, x + 3, y);
          this.doc.setTextColor(...this.design.mutedText);
          this.doc.text(extra, x + 3 + this.doc.getTextWidth(nombre), y);
          y += 4.6;
        }
      }
      y += 5;
    }

    
    if (cv.languages.length && y < PAGE_H - 30) {
      y = this.sidebarHeading(this.design.labels.languages, x, y, w);
      for (const lang of cv.languages) {
        this.useFont(8, 'normal', this.design.mutedText);
        this.doc.text(lang.name, x + 3, y);
        if (lang.level) {
          this.doc.setTextColor(...this.design.mutedText);
          this.doc.text(lang.level, x + w - 3, y, { align: 'right' });
        }
        y += 4.6;
      }
      y += 5;
    }

    
    if (cv.personalInfo.portfolio && this.design.showWebsite && y < PAGE_H - 30) {
      y = this.sidebarHeading(this.design.labels.website, x, y, w);
      this.useFont(8, 'normal', this.design.mutedText);
      y = this.paragraph(cv.personalInfo.portfolio, x, y, w);
    }
  }

  
  private sidebarHeading(title: string, x: number, y: number, w: number): number {
    if (!title) return y;
    this.useFont(7.5, 'bold', this.design.headingText, 1.2);
    const oscuro = this.design.sidebarBg[0] < 80;
    const tono: Rgb = oscuro ? [148, 163, 184] : this.design.headingText;
    this.doc.setTextColor(...tono);
    const texto = title.toUpperCase();
    if (this.design.headingStyle === 'pill') {
      
      const ancho = this.doc.getTextWidth(texto) + 8;
      this.doc.setFillColor(...this.design.accent);
      this.doc.roundedRect(x, y - 3.6, ancho, 6, 3, 3, 'F');
      this.doc.setTextColor(...this.design.onAccent);
      this.doc.text(texto, x + 4, y + 0.8);
      return y + 8;
    }
    this.doc.text(texto, x, y);
    return y + 6;
  }

  
  private drawChips(skills: Skill[], x: number, y: number, maxWidth: number): number {
    let cursorX = x;
    let cursorY = y;
    this.useFont(7.5, 'normal', [226, 232, 240]);

    for (const skill of skills) {
      const ancho = this.doc.getTextWidth(skill.name) + 5;
      if (cursorX + ancho > x + maxWidth) {
        cursorX = x;
        cursorY += 6;
      }
      this.doc.setFillColor(30, 41, 59);
      this.doc.setDrawColor(51, 65, 85);
      this.doc.roundedRect(cursorX, cursorY - 3.4, ancho, 5.4, 1.5, 1.5, 'FD');
      this.doc.setTextColor(226, 232, 240);
      this.doc.text(skill.name, cursorX + 2.5, cursorY + 0.4);
      cursorX += ancho + 2;
    }
    return cursorY + 6;
  }

  
  
  

  
  private drawFlowHeader(cv: PdfCv): void {
    const x = this.mainX;
    const w = this.mainW;
    const center = this.design.flowAlign === 'center' ? x + w / 2 : x;
    let y = 20;

    const grande = this.design.layout === 'sidebar';
    this.useFont(grande ? 26 : 22, 'bold', this.design.nameText, grande ? 0 : 0.4);
    const nombre = this.fullName(cv);
    if (this.design.flowAlign === 'center') {
      y = this.centered(nombre, center, y, w);
    } else {
      y = this.write(nombre, x, y);
    }

    if (cv.personalInfo.profession) {
      this.useFont(10, 'normal', this.design.mutedText);
      if (this.design.flowAlign === 'center') {
        y = this.centered(cv.personalInfo.profession, center, y, w);
      } else {
        y = this.write(cv.personalInfo.profession, x, y);
      }
      y += 1;
    }

    const contacto = this.contactLines(cv);
    if (contacto.length) {
      this.useFont(7.5, 'normal', this.design.mutedText, 0.2);
      const linea = contacto.join(this.design.layout === 'sidebar' ? '  ·  ' : '   /   ');
      if (this.design.flowAlign === 'center') {
        
        this.doc.text(linea, center, y, { align: 'center', maxWidth: w });
        y += this.lineHeight;
      } else {
        y = this.paragraph(linea, x, y, w);
      }
    }

    this.y = y + 6;
  }

  
  private drawHeaderBand(cv: PdfCv): void {
    const x = this.mainX;
    const w = this.mainW;
    const alto = 34;

    
    
    this.doc.setFillColor(...this.design.headerBandBg);
    this.doc.rect(x, 0, PAGE_W - x, alto, 'F');

    let y = 18;
    this.useFont(23, 'bold', [255, 255, 255], 0.6);
    y = this.write(this.fullName(cv).toUpperCase(), x + 8, y);

    if (cv.personalInfo.profession) {
      this.useFont(10, 'normal', [203, 213, 225], 1);
      y = this.write(cv.personalInfo.profession.toUpperCase(), x + 8, y + 1);
    }

    this.y = alto + 12;
  }

  
  
  

  private drawMainContent(cv: PdfCv): void {
    const x = this.mainX;
    const w = this.mainW;

    
    if (cv.summary.trim()) {
      if (this.design.labels.profile) {
        this.y = this.sectionHeading(this.design.labels.profile, x, this.y, w, this.design.headingStyle);
      }
      this.useFont(9, 'normal', this.design.mainText);
      this.y = this.paragraph(cv.summary, x, this.y, w);
      this.y += 6;
    }

    
    if (cv.experiences.length) {
      this.y = this.sectionHeading(
        this.design.labels.experience,
        x,
        this.y,
        w,
        this.design.headingStyle,
        this.design.accentAlt,
      );
      for (const exp of cv.experiences) {
        this.y = this.experienceItem(exp, x, this.y, w);
      }
      this.y += 5;
    }

    
    if (cv.education.length) {
      this.y = this.sectionHeading(
        this.design.labels.education,
        x,
        this.y,
        w,
        this.design.headingStyle,
        this.design.accentAlt,
      );
      for (const edu of cv.education) {
        this.y = this.educationItem(edu, x, this.y, w);
      }
      this.y += 5;
    }

    
    if (cv.projects.length) {
      this.y = this.sectionHeading(this.design.labels.projects, x, this.y, w, this.design.headingStyle);
      for (const proj of cv.projects) {
        this.y = this.projectItem(proj, x, this.y, w);
      }
      this.y += 5;
    }

    
    if (cv.certifications?.length && this.design.labels.certifications) {
      this.y = this.sectionHeading(
        this.design.labels.certifications,
        x,
        this.y,
        w,
        this.design.headingStyle,
        this.design.accentAlt,
      );
      for (const cert of cv.certifications) {
        this.y = this.certificationItem(cert, x, this.y, w);
      }
      this.y += 5;
    }

    
    if (cv.references?.length && this.design.labels.references) {
      this.y = this.sectionHeading(
        this.design.labels.references,
        x,
        this.y,
        w,
        this.design.headingStyle,
        this.design.accentAlt,
      );
      for (const ref of cv.references) {
        this.y = this.referenceItem(ref, x, this.y, w);
      }
      this.y += 5;
    }

    
    if (this.design.layout === 'single') {
      if (cv.skills.length) {
        this.y = this.sectionHeading(this.design.labels.skills, x, this.y, w, this.design.headingStyle);
        this.useFont(9, 'normal', this.design.mainText);
        const lista = cv.skills.map((s) => s.name).join('  ·  ');
        this.y = this.paragraph(lista, x, this.y, w);
        this.y += 5;
      }
      if (cv.languages.length) {
        this.y = this.sectionHeading(this.design.labels.languages, x, this.y, w, this.design.headingStyle);
        this.useFont(9, 'normal', this.design.mainText);
        const lista = cv.languages.map((l) => (l.level ? `${l.name} (${l.level})` : l.name)).join('  ·  ');
        this.y = this.paragraph(lista, x, this.y, w);
        this.y += 5;
      }
    }
  }

  
  private sectionHeading(
    title: string,
    x: number,
    y: number,
    w: number,
    style: HeadingStyle,
    color?: Rgb,
  ): number {
    if (!title) return y;
    const texto = title.toUpperCase();

    if (style === 'pill') {
      const ancho = this.doc.getTextWidth(texto) + 10;
      this.doc.setFillColor(...(color ?? this.design.accent));
      this.doc.roundedRect(x, y - 4, ancho, 7.5, 3.7, 3.7, 'F');
      this.useFont(8.5, 'bold', this.design.onAccent, 0.6);
      this.doc.text(texto, x + 5, y + 1);
      return y + 12;
    }

    this.useFont(9, 'bold', this.design.headingText, 0.9);

    if (style === 'bar') {
      this.doc.setFillColor(...this.design.accent);
      this.doc.rect(x, y - 4.4, 1.6, 5.6, 'F');
      this.doc.text(texto, x + 4, y);
      return y + 9;
    }

    if (style === 'rule') {
      this.doc.text(texto, x, y);
      this.doc.setDrawColor(...this.design.mutedText);
      this.doc.setLineWidth(0.3);
      this.doc.line(x, y + 2.4, x + w, y + 2.4);
      return y + 8;
    }

    
    this.doc.text(texto, x, y);
    return y + 8;
  }

  
  
  

  private experienceItem(exp: Experience, x: number, y: number, w: number): number {
    this.ensure(24);
    const period = formatPeriod(exp.startDate, exp.endDate, exp.isCurrentRole);

    y = this.titleAndPeriod(exp.position || '', period, x, y, w);

    const subtitulo = [exp.company, exp.location].filter(Boolean).join(' · ');
    if (subtitulo) {
      this.useFont(8.5, 'normal', this.design.mutedText);
      y = this.write(subtitulo, x, y);
    }
    if (exp.description) {
      this.useFont(9, 'normal', this.design.mainText);
      y = this.paragraph(exp.description, x, y + 0.5, w);
    }
    return y + 4;
  }

  private educationItem(edu: Education, x: number, y: number, w: number): number {
    this.ensure(18);
    const period = formatPeriod(edu.startDate, edu.endDate, edu.isCurrent);
    const titulo = [edu.degree, edu.field].filter(Boolean).join(' · ');

    y = this.titleAndPeriod(titulo, period, x, y, w);

    if (edu.institution) {
      this.useFont(8.5, 'italic', this.design.mutedText);
      y = this.write(edu.institution, x, y);
    }
    if (edu.description) {
      this.useFont(9, 'normal', this.design.mainText);
      y = this.paragraph(edu.description, x, y + 0.5, w);
    }
    return y + 4;
  }

  private projectItem(proj: Project, x: number, y: number, w: number): number {    this.ensure(18);
    const period = formatPeriod(proj.startDate, proj.endDate, false);

    y = this.titleAndPeriod(proj.name || '', period, x, y, w);

    if (proj.url) {
      this.useFont(8, 'normal', this.design.mutedText);
      y = this.write(proj.url, x, y);
    }
    if (proj.description) {
      this.useFont(9, 'normal', this.design.mainText);
      y = this.paragraph(proj.description, x, y + 0.5, w);
    }
    if (proj.technologies?.length) {
      this.useFont(8, 'italic', this.design.mutedText);
      y = this.write(`Stack: ${proj.technologies.join(', ')}`, x, y + 0.5);
    }
    return y + 4;
  }

  
  private certificationItem(cert: Certification, x: number, y: number, w: number): number {
    this.ensure(14);

    this.useFont(9.5, 'bold', this.design.mainText);
    y = this.write(cert.name || '', x, y);

    const meta = [cert.issuer, formatMonth(cert.date)].filter(Boolean).join(' · ');
    if (meta) {
      this.useFont(8.5, 'normal', this.design.accentAlt);
      y = this.write(meta, x, y + 0.5);
    }

    const extra = [cert.credentialId, cert.url].filter(Boolean).join(' · ');
    if (extra) {
      this.useFont(8, 'italic', this.design.mutedText);
      y = this.write(extra, x, y + 0.5);
    }
    return y + 4;
  }

  
  private referenceItem(ref: Reference, x: number, y: number, w: number): number {
    this.ensure(14);

    this.useFont(9.5, 'bold', this.design.mainText);
    y = this.write(ref.name || '', x, y);

    const cargo = [ref.position, ref.company].filter(Boolean).join(' · ');
    if (cargo) {
      this.useFont(8.5, 'normal', this.design.accentAlt);
      y = this.write(cargo, x, y + 0.5);
    }

    const relacion = ref.relationship?.trim();
    const contacto = [ref.email, ref.phone].filter(Boolean).join(' · ');
    if (relacion || contacto) {
      this.useFont(8, 'italic', this.design.mutedText);
      y = this.write([relacion, contacto].filter(Boolean).join(' | '), x, y + 0.5);
    }
    return y + 4;
  }

  
  private titleAndPeriod(titulo: string, period: string, x: number, y: number, w: number): number {
    this.useFont(10, 'bold', this.design.headingText);
    this.doc.text(titulo, x, y);

    if (!period) return y + 4.6;

    this.useFont(8, 'italic', this.design.mutedText);
    const anchoPeriodo = this.doc.getTextWidth(period);
    this.useFont(10, 'bold', this.design.headingText);
    if (this.doc.getTextWidth(titulo) + anchoPeriodo + 4 > w) {
      y += 4.6;
      this.useFont(8, 'italic', this.design.mutedText);
      this.doc.text(period, x, y);
      return y + 4.2;
    }

    this.useFont(8, 'italic', this.design.mutedText);
    this.doc.text(period, x + w, y, { align: 'right' });
    return y + 4.6;
  }

  
  
  

  
  private fullName(cv: PdfCv): string {
    const { firstName, lastName } = cv.personalInfo;
    return [firstName, lastName].filter(Boolean).join(' ').trim() || 'Curriculum Vitae';
  }

  
  private contactLines(cv: PdfCv): string[] {
    const info = cv.personalInfo;
    const ciudad = [info.city, info.country].filter(Boolean).join(', ');
    return [
      info.email,
      info.phone,
      ciudad,
      info.linkedin,
      info.portfolio,
    ].map((v) => (v ?? '').trim()).filter(Boolean);
  }

  
  private centered(text: string, center: number, y: number, w: number): number {
    this.doc.text(text, center, y, { align: 'center', maxWidth: w });
    return y + this.lineHeight;
  }

  
  private drawAvatar(cv: PdfCv, center: number, y: number, diameter: number): number {
    const r = diameter / 2;
    const foto = cv.personalInfo.profileImage;

    if (foto) {
      this.doc.addImage(foto, 'JPEG', center - r, y, diameter, diameter, undefined, 'FAST');
    } else {
      this.doc.setFillColor(...this.design.accent);
      this.doc.circle(center, y + r, r, 'F');
      this.useFont(diameter * 1.5, 'bold', this.design.onAccent);
      this.doc.text(this.initials(cv), center, y + r + 1.6, { align: 'center' });
    }
    return y + diameter + 4;
  }

  
  private initials(cv: PdfCv): string {
    const { firstName, lastName } = cv.personalInfo;
    const initials = `${firstName.charAt(0) || ''}${lastName.charAt(0) || ''}`.toUpperCase();
    return initials || 'CV';
  }
}
