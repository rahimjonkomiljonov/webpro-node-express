// Exercise 2: exports is only a second name for module.exports.
exports.add = (a, b) => a + b; // works: adds a property to the exported object

// Reassigning `exports` breaks the link, so this function is NOT exported.
exports = function lost() {};
