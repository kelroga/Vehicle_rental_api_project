"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestStatus = exports.AvailabilityStatus = exports.Role = void 0;
var Role;
(function (Role) {
    Role["Customer"] = "Customer";
    Role["Admin"] = "Admin";
})(Role || (exports.Role = Role = {}));
var AvailabilityStatus;
(function (AvailabilityStatus) {
    AvailabilityStatus["Available"] = "Available";
    AvailabilityStatus["Unavailable"] = "Unavailable";
})(AvailabilityStatus || (exports.AvailabilityStatus = AvailabilityStatus = {}));
var RequestStatus;
(function (RequestStatus) {
    RequestStatus["Pending"] = "Pending";
    RequestStatus["Approved"] = "Approved";
    RequestStatus["Rejected"] = "Rejected";
    RequestStatus["Completed"] = "Completed";
})(RequestStatus || (exports.RequestStatus = RequestStatus = {}));
//# sourceMappingURL=enums.js.map