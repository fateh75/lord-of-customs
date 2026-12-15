import { types, statuses, payments } from './model.js';
const state = 'New|In progress|Waiting|Done',
  priority = 'Normal|High|Urgent',
  date = 'date:D:Date',
  note = 'internal:A:Private notes',
  person = 'name:!:Name;phone:t:Mobile;email:E:Email;city:t:City;state:t:State;pin:t:PIN code;address:A:Address',
  live = 'active:B:Active',
  total = 'amount:N:Amount (₹)',
  due = 'due:D:Due date',
  order = 'order:t:Order number',
  assignee = 'assignee:t:Assigned to';
const def = (title, one, cols, fields, group = 'Operations') => ({
  title,
  one,
  cols: cols.split(' '),
  fields: parse(fields),
  group
});
export const parse = s => s.split(';').map(f => {
  let [key, type, label] = f.split(':');
  return {
    key,
    type,
    label: label || key[0].toUpperCase() + key.slice(1)
  };
});
export const modules = {
  orders: def('Orders', 'order', 'id name date total payment status', 'status:' + statuses.join('|') + ';payment:' + payments.join('|') + ';priority:' + priority + ';' + due + ';' + assignee + ';courier:t:Courier;tracking:t:Tracking number;publicNote:A:Customer update;' + note + ';' + person),
  jobs: def('Print queue', 'print job', 'name order due assignee status', 'name:!:Job;' + order + ';status:Awaiting artwork|Proof ready|Approved|Printing|Quality check|Reprint|Ready;qty:N:Copies;' + priorityField() + ';' + due + ';' + assignee + ';image:I:Proof image;' + note),
  returns: def('Returns', 'return', 'name order date amount status', 'name:!:Customer;' + order + ';' + date + ';status:Requested|Approved|In transit|Received|Rejected|Closed;reason:A:Reason;resolution:Refund|Exchange|Reprint|Credit;' + total + ';' + note),
  tasks: def('Tasks', 'task', 'name priority due assignee status', 'name:!:Task;status:' + state + ';' + priorityField() + ';' + due + ';' + assignee + ';' + note),
  products: def('Products', 'product', 'name type sku price stock active', 'name:!:Product name;type:' + types.join('|') + ';theme:t:Theme;sku:t:SKU;image:I:Cover image;price:N:Price (₹);mrp:N:Compare price (₹);cost:N:Unit cost (₹);rank:N:Sort priority;stock:N:Units available;threshold:N:Low stock alert;track:B:Track stock;active:B:Published;featured:B:Show in studio picks;custom:B:Allow personalization;description:A:Description;options:A:Variants (name|extra price, name|extra price);supplier:t:Supplier;' + note, 'Catalogue'),
  materials: def('Materials', 'material', 'name sku stock unit supplier', 'name:!:Material;sku:t:SKU;unit:Sheets|Units|Rolls|Packs|Boxes|ml;stock:N:On hand;threshold:N:Restock level;cost:N:Cost per unit;location:t:Storage location;supplier:t:Supplier;' + note, 'Catalogue'),
  suppliers: def('Suppliers', 'supplier', 'name phone city lead active', person + ';lead:N:Lead time (days);terms:t:Payment terms;' + live + ';' + note, 'Catalogue'),
  purchases: def('Purchasing', 'purchase', 'name supplier qty amount status', 'name:!:Item or reference;supplier:t:Supplier;qty:N:Quantity;' + total + ';' + date + ';' + due + ';status:Draft|Ordered|Part received|Received|Cancelled;payment:Unpaid|Partial|Paid;' + note, 'Catalogue'),
  contacts: def('Customers', 'customer', 'name phone city tag email', person + ';tag:Customer|VIP|Wholesale|Lead|Returning;birthday:D:Birthday;' + due + ';' + note, 'Customers'),
  inbox: def('Inbox', 'enquiry', 'name email date status', 'name:!:Customer;email:E:Email;phone:t:Mobile;message:A:Message;status:' + state + ';' + assignee + ';' + due + ';' + note, 'Customers'),
  reviews: def('Reviews', 'review', 'name product rating status', 'name:!:Reviewer;email:E:Email;product:t:Product;rating:5|4|3|2|1;message:A:Review;status:New|Published|Hidden;' + note, 'Customers'),
  subscribers: def('Subscribers', 'subscriber', 'name email date active', 'name:!:Name;email:E:Email;' + date + ';' + live + ';' + note, 'Customers'),
  codes: def('Discounts', 'discount', 'name mode value end active', 'name:!:Coupon code;mode:Percent|Flat|Free shipping;value:N:Discount;min:N:Minimum subtotal;cap:N:Max savings (0 = unlimited);limit:N:Redemption limit (0 = unlimited);start:D:Start date;end:D:Expiry;' + live, 'Marketing'),
  campaigns: def('Campaigns', 'campaign', 'name channel start budget status', 'name:!:Campaign;channel:Instagram|Email|In store|Other;start:D:Starts;end:D:Ends;budget:N:Budget;code:t:Coupon;status:Draft|Scheduled|Live|Ended;message:A:Copy;image:I:Creative;' + note, 'Marketing'),
  templates: def('Quick replies', 'reply', 'name topic message', 'name:!:Title;topic:Order|Shipping|Custom work|Payment|Support;message:A:Message', 'Marketing'),
  faqs: def('FAQs', 'FAQ', 'name active', 'name:!:Question;answer:A:Answer;' + live, 'Marketing'),
  expenses: def('Expenses', 'expense', 'name date category amount payment', 'name:!:Expense;' + date + ';category:Printing|Shipping|Packaging|Ads|Tools|Staff|Other;' + total + ';payment:Paid|Due;' + order + ';image:I:Receipt;' + note, 'Finance'),
  shipping: def('Shipping zones', 'zone', 'name fee free blocked active', 'name:!:PIN prefix;fee:N:Delivery (₹);free:N:Free above (₹);blocked:B:Exclude from delivery;' + live, 'Finance'),
  team: def('Team access', 'manager', 'name email active', 'name:!:Manager;email:E:ChatGPT sign-in email;' + live, 'System'),
  log: def('Activity log', 'event', 'date actor name', 'date:t:Time;actor:t:By;name:t:Action', 'System')
};
function priorityField() {
  return 'priority:' + priority;
}
export const prefs = {
  'Storefront': parse('brand:!:Brand;instagram:!:Instagram username;artists:A:Music search shortcuts (comma separated);announcement:t:Announcement;headline:!:Homepage heading;accent:!:Heading ending;subtitle:A:Homepage description;story:A:Our story;support:t:Support contact;studio:B:Personalization;newsletter:B:Email signup;showReviews:B:Published reviews;showFaq:B:Questions'),
  'Checkout': parse('open:B:Accept orders;manual:B:Confirm before payment;cod:B:Offer cash on delivery;codFee:N:COD fee;upi:t:UPI ID (empty disables UPI);payee:t:UPI recipient;fee:N:Shipping (₹);free:N:Free shipping threshold;min:N:Order minimum;max:N:Maximum quantity;gift:B:Offer gift wrapping;giftFee:N:Wrapping fee'),
  'Policies': parse('shippingText:A:Delivery information;policy:A:Returns and changes;privacy:A:Data use')
};
export const views = {
  unpaid: ['Payments', 'orders', o => o.payment !== 'Paid' && o.status !== 'Cancelled'],
  proof: ['UTR review', 'orders', o => o.payment === 'Review UTR'],
  packing: ['Dispatch', 'orders', o => ['Packed', 'Shipped'].includes(o.status)],
  stock: ['Low stock', 'products', p => p.track && p.stock <= p.threshold],
  hidden: ['Unpublished', 'products', p => !p.active],
  overdue: ['Overdue', 'tasks', p => p.status !== 'Done' && p.due && p.due < new Date().toISOString().slice(0, 10)]
};
