const Joi = require('joi');

const validateRegister = (data) => {
    const schema = Joi.object({
        firstName: Joi.string().required().min(2).max(50),
        lastName: Joi.string().required().min(2).max(50),
        email: Joi.string().required().email(),
        password: Joi.string().required().min(6).max(50),
        // confirmPassword: Joi.string()
        //     .required()
        //     .valid(Joi.ref('password'))
        //     .messages({
        //         'any.only': 'Passwords must match',
        //     }),
    });
    return schema.validate(data);
};

const validateLogin = (data) => {
    const schema = Joi.object({
        email: Joi.string().required().email(),
        password: Joi.string().required(),
    });
    return schema.validate(data);
};

const validateProduct = (data) => {
    const schema = Joi.object({
        name: Joi.string().required().min(3).max(100),
        description: Joi.string().required().min(10),
        price: Joi.number().required().positive(),
        discountPrice: Joi.number().positive().optional(),
        category: Joi.string()
            .required()
            .valid('Electronics', 'Clothing', 'Books', 'Home', 'Sports', 'Other'),
        stock: Joi.number().required().min(0),
        sku: Joi.string().required(),
        images: Joi.array().items(Joi.string()).optional(),
    });
    return schema.validate(data);
};

const validateCheckout = (data) => {
    const schema = Joi.object({
        shippingAddress: Joi.object({
            street: Joi.string().required(),
            city: Joi.string().required(),
            state: Joi.string().required(),
            zipCode: Joi.string().required(),
            country: Joi.string().required(),
        }).required(),
        paymentMethod: Joi.string()
            .required()
            .valid('credit_card', 'debit_card', 'paypal', 'bank_transfer'),
    });
    return schema.validate(data);
};

module.exports = {
    validateRegister,
    validateLogin,
    validateProduct,
    validateCheckout,
};
