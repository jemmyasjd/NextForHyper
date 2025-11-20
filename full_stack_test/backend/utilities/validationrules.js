const { email } = require("../languages/en");

const rules = {

    signup: {
        email: "required|email",
        name: "required|string",
        password: "required|string|min:6",
        bio: "required|string",
        gender: "required|string|in:Male,Female",
    },

    likeSong : {
        song_id: "required|integer",
    },

    favSong : {
        song_id: "required|integer",
    },

    getUserByAdmin: {
        user_id: "required|integer",
    },

    getOrderDetails: {
        order_id : "required|integer",
    },

    getOrderDetailsAdmin: {
        order_id : "required|integer",

    },

    song: {
        name: "required|string",
        artist: "required|string",
        genre_id: "required|integer",
        mood_id: "required|integer",
        image_url: "required|string",
        preview_url: "required|string",
    },

    updateSong : {
        song_id : "required|integer",
        name: "required|string",
        artist: "required|string",
        genre_id: "required|integer",
        mood_id: "required|integer",
        image_url: "required|string",
        preview_url: "required|string",
    },

    deleteSong : {
        song_id : "required|integer"
    },


    login_simple: {
        login_type: "required|string|in:simple,facebook,google,apple",
        loginid: "required|email",
        password: "required|string",
        // device_token: "required|string",
        // device_type: "required|string",
        // os_version: "required|string",
        // latitude: "required|string",
        // longitude: "required|string",
        // app_version: "required|string"
    },
    login_social: {
        login_type: "required|string|in:simple,facebook,google,apple",
        loginid: "required|email",
        social_id: "required|string",
        device_token: "required|string",
        device_type: "required|string",
        os_version: "required|string",
        latitude: "required|string",
        longitude: "required|string",
        app_version: "required|string"
    },

    signup_simple: {
        login_type: "required|string|in:simple,facebook,google,apple",
        // mobile: "required|numeric",
        name: "required|string",
        bio: "required|string",
        gender: "required|string|in:Male,Female",
        // address: "required|string",
        // country_code : "required|string",
        email: "required|email",
        // profile_image: "required|string|max:255",
        password: "required|string|min:6",
        // device_token: "required|string",
        // device_type: "required|string",
        // latitude: "required|string",
        // longitude: "required|string",
        // os_version: "required|string",
        // app_version: "required|string"
    },
    signup_social: {
        login_type: "required|string|in:simple,facebook,google,apple",
        social_id: "required|string",
        device_token: "required|string",
        device_type: "required|string",
        latitude: "required|string",
        longitude: "required|string",
        email: "required|email",
        mobile: "required|numeric",
        os_version: "required|string",
        app_version: "required|string"
    },

    login: {
        email: "required|email",
        password: "required|string|min:6",
    },

    resendOtp: {
        number: "nullable|numeric",
        email: "required|email",
        type: "required|string|in:signup,forget"
    },

    forgetPasswordwithEmail: {
        email: "required|email"
    },

    pauseTime: {
        task_id: "required|integer",
        time: "required|integer",
    },

    task: {
        name: "required|string",
        desc: "required|string",
        deadline: "required|date",
    },

    changeStatus: {
        task_id: "required|integer",
        status: "required|string|in:in_progress,completed",
    },

    product: {
        image: "required|string",
        name: "required|string",
        description: "required|string",
        price: "required|numeric",
        category: "required|integer",
    },

    address: {
        area: "required|string",
        number: "required|integer",
        block: "required|string",
        road: "required|string",
        address : "required|string",
        type: "required|string|in:home,office",
      },
      


    blog: {
        title: "required|string",
        content: "required|string",
        tags: "required|string",
    },

    updateBlog: {
        title: "required|string",
        content: "required|string",
        tags: "required|string",
        blog_id: "required|integer",
    },
    updateProduct: {
        product_id: "required|integer",
        image: "required|string",
        name: "required|string",
        description: "required|string",
        price: "required|numeric",
        category: "required|integer",
    },

    deleteProduct: {
        product_id: "required|integer",
    },

    updateUser: {
        name: "required|string",
        email: "required|email",
        password: "required|string",
        bio: "required|string",
        gender: "required|string",
    },

    updateUserByAdmin: {
        user_id: "required|integer",
        name: "required|string",
        email: "required|email",
        bio: "required|string",
        gender: "required|string",
    },

    updateOrderStatus: {
        order_id: "required|integer",
        o_status: "required|string|in:delivered,pending,cancelled"
    },
    placeOrder: {
        pay_type: "required|string|in:cash,card,upi",
        total_price: "required|numeric",
        address: "required|integer",
    },

    insertCart: {
        product_id: "required|integer",
        quantity: "required|integer|min:1"
    },
    removeCart: {
        product_id: "required|integer"
      },
      

    deleteBlog: {
        blog_id: "required|integer",
    }





};

module.exports = rules;
