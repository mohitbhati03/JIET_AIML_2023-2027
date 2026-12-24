const EventEmitter = require('events');

class Order extends EventEmitter {}
const order = new Order();

order.on('placed', (id, item) => console.log(`Order ${id} placed for ${item}`));
order.on('placed', (id) => console.log(`Confirmation mail queued for order ${id}`));
order.once('welcome', () => console.log('Welcome! (shown only once)'));
order.on('error', (err) => console.log('Error handled:', err.message));

order.emit('welcome');
order.emit('welcome');                 // ignored, listener already removed
order.emit('placed', 101, 'Chair');
order.emit('error', new Error('Payment failed'));
console.log('Listeners on "placed":', order.listenerCount('placed'));
