"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseDateOnly = parseDateOnly;
exports.todayDateOnly = todayDateOnly;
exports.rentalDays = rentalDays;
const MS_PER_DAY = 24 * 60 * 60 * 1000;
function parseDateOnly(value) {
    return new Date(`${value}T00:00:00Z`);
}
function todayDateOnly(timeZone = 'Asia/Manila') {
    return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
function rentalDays(startDate, endDate) {
    return Math.round((parseDateOnly(endDate).getTime() - parseDateOnly(startDate).getTime()) / MS_PER_DAY);
}
//# sourceMappingURL=date.util.js.map