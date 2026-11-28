"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CheckConstraintsService = exports.CHECK_CONSTRAINTS = void 0;
exports.ensureCheckConstraints = ensureCheckConstraints;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
exports.CHECK_CONSTRAINTS = [
    { table: 'vehicles', name: 'CHK_Vehicles_DailyRate', expr: '`DailyRate` > 0' },
    { table: 'rental_requests', name: 'CHK_RentalRequests_TotalCost', expr: '`TotalCost` >= 0' },
    { table: 'rental_requests', name: 'CHK_RentalRequests_Dates', expr: '`EndDate` > `StartDate`' },
];
async function ensureCheckConstraints(ds, logger) {
    for (const c of exports.CHECK_CONSTRAINTS) {
        const rows = await ds.query(`SELECT 1 FROM information_schema.TABLE_CONSTRAINTS
        WHERE CONSTRAINT_SCHEMA = DATABASE() AND TABLE_NAME = ? AND CONSTRAINT_NAME = ? AND CONSTRAINT_TYPE = 'CHECK'`, [c.table, c.name]);
        if (rows.length === 0) {
            await ds.query(`ALTER TABLE \`${c.table}\` ADD CONSTRAINT \`${c.name}\` CHECK (${c.expr})`);
            logger?.log(`Added CHECK constraint ${c.name}`);
        }
    }
}
let CheckConstraintsService = class CheckConstraintsService {
    constructor(dataSource) {
        this.dataSource = dataSource;
        this.logger = new common_1.Logger('Database');
    }
    async onApplicationBootstrap() {
        try {
            await ensureCheckConstraints(this.dataSource, this.logger);
        }
        catch (err) {
            this.logger.warn(`Could not add CHECK constraints (older MySQL version?): ${err.message}`);
        }
    }
};
exports.CheckConstraintsService = CheckConstraintsService;
exports.CheckConstraintsService = CheckConstraintsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], CheckConstraintsService);
//# sourceMappingURL=check-constraints.js.map