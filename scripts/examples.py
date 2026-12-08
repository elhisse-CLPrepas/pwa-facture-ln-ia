"""Dix pièces synthétiques sans identité réelle ; génération reproductible."""
from pathlib import Path
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
import json, shutil
ROOT=Path(__file__).resolve().parents[1]/'web'/'exemples'
ROOT.mkdir(exist_ok=True)
FONT=Path('C:/Windows/Fonts/arial.ttf')
def text(ref,deadline=True):
 return ['EXERCICE FICTIF - NON VALABLE',f'Facture : {ref}','Fournisseur : Atelier Demo Fictif','Date : 28/11/2026','Devise : MAD','Designation : Prestation pedagogique','HT : 500,00 MAD','TVA : 100,00 MAD','TTC : 600,00 MAD']+(['Echeance : 28/12/2026'] if deadline else ['Echeance :'])
def picture(ref,deadline=True):
 im=Image.new('RGB',(1240,1754),'white');d=ImageDraw.Draw(im);font=ImageFont.truetype(str(FONT),32)
 d.rectangle((65,65,1175,1650),outline='#12263e',width=3)
 for i,t in enumerate(text(ref,deadline)):d.text((100,110+i*100),t,fill='#12263e',font=font)
 d.text((100,1510),'Aucun envoi - aucune valeur comptable',font=font,fill='#12263e');return im
def pdf(name,ref,scanned=False,pages=1):
 c=canvas.Canvas(str(ROOT/name),pagesize=(595,842));c.setTitle('Document pedagogique fictif');c.setAuthor('Atelier LN-IA')
 for n in range(pages):
  if scanned:c.drawImage(ImageReader(picture(ref)),0,0,width=595,height=842)
  else:
   c.setFillColorRGB(.07,.15,.24);c.rect(30,720,535,90,fill=1);c.setFillColorRGB(1,1,1);c.setFont('Helvetica-Bold',16);c.drawString(45,775,'DOCUMENT PEDAGOGIQUE FICTIF');c.setFillColorRGB(.07,.15,.24);c.setFont('Helvetica',14)
   for i,t in enumerate(text(ref)):c.drawString(45,680-i*42,t)
   c.setFont('Helvetica',11);c.drawString(45,55,f'SPECIMEN - NON VALABLE / page {n+1} sur {pages}')
  c.showPage()
 c.save()
pdf('01-pdf-textuel.pdf','F-101')
pdf('02-pdf-scan.pdf','F-102',True)
picture('F-104').rotate(4,expand=True,fillcolor='white').save(ROOT/'03-photo-inclinee.jpg',quality=90)
im=picture('F-105');shade=Image.new('RGB',im.size);px=shade.load()
for x in range(im.width):
 v=int(110+145*x/im.width)
 ImageDraw.Draw(shade).line((x,0,x,im.height),fill=(v,v,v))
from PIL import ImageChops
ImageChops.multiply(im,shade).save(ROOT/'04-photo-ombre.jpg',quality=90)
ImageEnhance.Contrast(picture('F-106')).enhance(.22).save(ROOT/'05-faible-contraste.jpg',quality=90)
pdf('06-multipage.pdf','F-107',pages=2)
picture('F-108',False).save(ROOT/'07-echeance-absente.png')
shutil.copyfile(ROOT/'01-pdf-textuel.pdf',ROOT/'08-doublon.pdf')
shutil.copyfile(ROOT/'F-103-scan-fictif.png',ROOT/'09-total-incoherent.png')
(ROOT/'10-invalide.pdf').write_bytes(b'CECI EST UN FICHIER INVALIDE INTENTIONNEL POUR LA RECETTE')
cases=[('01-pdf-textuel.pdf','PDF textuel','F-101',600,'Lecture directe du texte PDF'),('02-pdf-scan.pdf','PDF image','F-102',600,'OCR navigateur'),('03-photo-inclinee.jpg','Photo inclinée','F-104',600,'Redresser manuellement environ -4 degrés'),('04-photo-ombre.jpg','Photo avec ombre','F-105',600,'Vérifier chaque champ OCR'),('05-faible-contraste.jpg','Contraste faible','F-106',600,'Une mauvaise lecture doit rester à vérifier'),('06-multipage.pdf','Deux pages, une facture','F-107',600,'Ne pas compter deux factures'),('07-echeance-absente.png','Échéance absente','F-108',600,'Ne pas inventer de date'),('08-doublon.pdf','Copie exacte du premier fichier','F-101',600,'Refuser le doublon par empreinte'),('09-total-incoherent.png','Totaux incohérents','F-103',600,'TTC lu 610 ; corriger à 600 avec motif'),('10-invalide.pdf','Fichier volontairement invalide',None,None,'Refus de signature')]
(ROOT/'attendus.json').write_text(json.dumps([dict(zip(['file','case','ref','ttcAttenduMAD','controle'],r)) for r in cases],ensure_ascii=False,indent=2),encoding='utf-8')
rows=''.join(f'<tr><td><a href="{f}" download>{f}</a></td><td>{case}</td><td>{control}</td></tr>' for f,case,ref,total,control in cases)
(ROOT/'index.html').write_text('<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="../style.css"><title>Dix documents fictifs</title><main><h1>Dix documents pour l’atelier</h1><p>Entièrement synthétiques. Aucun fichier client. Le doublon et le fichier invalide doivent être refusés : dix fichiers ne signifient pas dix factures validées.</p><p><a href="../">Retour à la PWA</a> · <a href="attendus.json">Résultats attendus</a></p><table><thead><tr><th>Fichier</th><th>Situation</th><th>Contrôle attendu</th></tr></thead><tbody>'+rows+'</tbody></table></main></html>',encoding='utf-8')
print('10 documents fictifs générés et indexés.')
