"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.assertSelfOrAdmin = assertSelfOrAdmin;
const common_1 = require("@nestjs/common");
const enums_1 = require("./enums");
function assertSelfOrAdmin(user, ownerId) {
    if (user.role !== enums_1.Role.Admin && user.userId !== ownerId) {
        throw new common_1.ForbiddenException('You can only access your own records.');
    }
}
//# sourceMappingURL=access.util.js.map