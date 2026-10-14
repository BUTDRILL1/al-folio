import fs from 'fs';


// Generate safe recruiter ID
function generateId(company: string, name: string): string {
  const base = `${company}-${name}`.toLowerCase().replace(/[^a-z0-9_-]/g, '');
  const id = base.replace(/^[^a-z0-9]+/, ''); // must start with a-z0-9
  if (!id) return `r-${Math.random().toString(36).substring(2, 8)}`;
  return id.substring(0, 64);
}

const RECRUITER_ID_REGEX = /^[a-z0-9][a-z0-9_-]{0,63}$/;

function getLinks(domain: string, id: string) {
  if (!RECRUITER_ID_REGEX.test(id)) {
    throw new Error(`Invalid ID generated: ${id}`);
  }
  return {
    siteLink: `${domain}/?r=${id}`,
    resumeLink: `${domain}/resume?r=${id}`
  };
}

async function main() {
  const args = process.argv.slice(2);
  const domain = process.env.NEXT_PUBLIC_SITE_URL || 'https://example.com';

  if (args[0] === '--csv') {
    const inCsvIndex = args.indexOf('--csv') + 1;
    const outCsvIndex = args.indexOf('--out') + 1;
    
    if (inCsvIndex === 0 || !args[inCsvIndex]) throw new Error('Input CSV not specified');
    const inCsv = args[inCsvIndex];
    const outCsv = outCsvIndex > 0 && args[outCsvIndex] ? args[outCsvIndex] : 'out.csv';
    
    if (!fs.existsSync(inCsv)) throw new Error(`File ${inCsv} not found`);
    
    const content = fs.readFileSync(inCsv, 'utf8');
    const lines = content.split('\n').filter(l => l.trim());
    
    const header = lines[0].toLowerCase();
    if (!header.includes('company') || !header.includes('name')) {
        throw new Error('CSV must have company and name columns');
    }
    
    const outLines = [lines[0].trim() + ',site_link,resume_link'];
    for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(',').map(s => s.trim());
        const company = parts[0];
        const name = parts[1];
        if (!company || !name) continue;
        
        const id = generateId(company, name);
        const { siteLink, resumeLink } = getLinks(domain, id);
        
        outLines.push(`${lines[i].trim()},${siteLink},${resumeLink}`);
    }
    
    fs.writeFileSync(outCsv, outLines.join('\n'));
    console.log(`Wrote ${outLines.length - 1} links to ${outCsv}`);
  } else {
    const company = args[0];
    const name = args[1];
    if (!company || !name) {
      console.log('Usage: npx tsx scripts/make-link.ts "<Company>" "<Name>"');
      console.log('       npx tsx scripts/make-link.ts --csv <in.csv> --out <out.csv>');
      return;
    }
    
    const id = generateId(company, name);
    const { siteLink, resumeLink } = getLinks(domain, id);
    
    console.log(`Recruiter ID: ${id}`);
    console.log(`Site link:    ${siteLink}`);
    console.log(`Resume link:  ${resumeLink}`);
  }
}

main().catch(console.error);
