"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactModel = exports.ContactSchema = void 0;
const mongoose_1 = require("mongoose");
exports.ContactSchema = new mongoose_1.Schema({
    email: String,
    reason: String,
    description: String,
    answered: {
        type: Boolean,
        default: false,
    }
});
exports.ContactModel = (0, mongoose_1.model)('Contact', exports.ContactSchema, 'contacts');
//# sourceMappingURL=contact.model.js.map