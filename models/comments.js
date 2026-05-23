const {Schema, model} = require('mongoose');

const comment_Schema = new Schema({
    content: {
        type: String,
        required: true,

    },
    blogId: {
        type: Schema.Types.ObjectId,
        ref: "blog_model",
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: "user",
    },
});

const Comment = model('comment', comment_Schema);

module.exports = Comment;