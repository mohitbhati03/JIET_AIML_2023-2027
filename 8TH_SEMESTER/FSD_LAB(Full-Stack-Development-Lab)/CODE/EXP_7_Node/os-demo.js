const os = require('os');
const gb = (bytes) => (bytes / 1024 ** 3).toFixed(2) + ' GB';

console.log('Platform     :', os.platform());
console.log('Architecture :', os.arch());
console.log('OS type      :', os.type(), os.release());
console.log('CPU cores    :', os.cpus().length);
console.log('Total memory :', gb(os.totalmem()));
console.log('Free memory  :', gb(os.freemem()));
console.log('Home dir     :', os.homedir());
console.log('Uptime       :', (os.uptime() / 3600).toFixed(2), 'hours');
