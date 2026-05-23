const {model, Schema, default: mongoose} = require('mongoose');

const blog_model_Schema = new Schema({
    title: {
        type: String,
        required: true,

    },
    body: {
        type: String,
        required: true,

    },
    coverImageURL: {
        type: String,
        required: false,
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
    }
},{timestamps: true});

const blog_Model = model('blog_model', blog_model_Schema);

module.exports = {
    blog_Model,
}