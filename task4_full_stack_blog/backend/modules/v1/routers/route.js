const Route = require('express/lib/router/route');
const User = require('../controllers/User');
const route = require('express').Router();

   
route.post('/user/test',User.test)
route.post('/api/blog/list',User.getBlog)
route.post('/api/blog/create',User.createBlog)
route.post('/api/blog/delete',User.deleteBlog)
route.post('/api/blog/update',User.updateBlog)


module.exports = route;