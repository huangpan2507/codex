const [extractorPath, url] = process.argv.slice(2);
require(extractorPath).extract(url, { shouldReturnContent: true }).then(
  result => process.stdout.write(JSON.stringify(result)),
  error => { console.error(error.message); process.exitCode = 1; },
);
