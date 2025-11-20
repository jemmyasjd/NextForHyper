const { email } = require("../languages/en");

const rules = {
    
    signup:{
        email : "required|email",
        name : "required|string",
        password : "required|string|min:6",
    },
    
    login:{
        email : "required|email",
        password : "required|string|min:6",
    },

    pauseTime: {
        task_id : "required|integer",
        time : "required|integer",
    },

    task : {
        name : "required|string",
        desc : "required|string",
        deadline : "required|date",
    },

    changeStatus: {
        task_id : "required|integer",
        status : "required|string|in:in_progress,completed",
    },
    
    blog : {
        title: "required|string",
        content: "required|string",
        tags : "required|string",
    },

    updateBlog : {
        title: "required|string",
        content: "required|string",
        tags : "required|string",
        blog_id : "required|integer",
    },

    deleteBlog : {
        blog_id : "required|integer",
    }
    
    
    
    
    
};

module.exports = rules;
