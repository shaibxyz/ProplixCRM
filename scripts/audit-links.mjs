
import { linkinator } from 'linkinator';
import path from 'path';
import process from 'process';

/** @type {any} */
const proc = process;

async function runAudit() {
  const checker = new linkinator.LinkChecker();

  checker.on('link', (link) => {
    console.log(`Checking ${link.url} ...`);
  });

  const filePath = path.resolve(proc.cwd(), 'index.html');
  console.log(`Starting link audit for: ${filePath}`);

  try {
    const result = await checker.check({
      path: filePath,
      recurse: true,
      // Add URLs to skip if they are known to be problematic for crawlers or are placeholders
      linksToSkip: [
        'https://i.pravatar.cc', // This service is for placeholders and can be skipped
      ]
    });

    console.log(`\nAudit Complete. Scanned ${result.links.length} links.`);

    const brokenLinks = result.links.filter((link) => link.state === 'BROKEN');

    if (brokenLinks.length > 0) {
      console.error('\n--- BROKEN LINKS DETECTED ---');
      brokenLinks.forEach(link => {
        console.error(`- URL: ${link.url}`);
        console.error(`  Status: ${link.status}`);
        console.error(`  Parent: ${link.parent}`);
      });
      console.error('---------------------------\n');
      proc.exit(1);
    } else {
      console.log('\n✅ All links are OK!\n');
      proc.exit(0);
    }
  } catch (error) {
    console.error('An error occurred during the link audit:', error);
    proc.exit(1);
  }
}

runAudit();
