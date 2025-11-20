const Route = require('express/lib/router/route');
const User = require('../controllers/User');
const route = require('express').Router();
const upload = require('../../../utilities/fileupload')
const middleware = require('../../../middlewares/validators')


route.post('/api/user/signup/',User.signup);   
route.post('/api/user/login/',User.login); 
route.post('/api/user/logout/',User.logout);   

route.post('/api/user/genre',User.getGenre);
route.post('/api/user/mood',User.getMood);
route.post('/api/user/like',middleware.isUser,User.likeSong);
route.post('/api/user/fav',middleware.isUser,User.favSong);
route.post('/api/user/getfav',middleware.isUser,User.getFav);
route.post('/api/user/song',middleware.isUser,User.getSongs);

route.post('/api/admin/song',middleware.isAdmin,User.getAdminSongs);
route.post('/api/admin/stats',middleware.isAdmin,User.getStats)
route.post('/api/admin/add',middleware.isAdmin,User.addSong)
route.post('/api/admin/update',middleware.isAdmin,User.updateSong)
route.post('/api/admin/delete',middleware.isAdmin,User.deleteSong)





route.post('/api/product/',User.getProducts)
route.post('/api/product/add',middleware.isAdmin,User.createProduct)
route.post('/api/product/update',middleware.isAdmin,User.updateProduct)
route.post('/api/product/delete',middleware.isAdmin,User.deleteProduct)
route.post('/api/admin/get',middleware.isAdmin,User.getUserByAdmin)
route.post('/api/admin/block',middleware.isAdmin,User.blockUserByAdmin)
route.post('/api/admin/delete',middleware.isAdmin,User.deleteUserByAdmin)
route.post('/api/admin/update',middleware.isAdmin,User.updateUserByAdmin)
route.post('/api/admin/getorder',middleware.isAdmin,User.getOrders)
route.post('/api/admin/updateorder',middleware.isAdmin,User.updateOrderStatus)
route.post('/api/admin/orderdetail',middleware.isAdmin,User.getOrderDetailsAdmin)
route.post('/api/user/category',User.getCategory)


route.post('/api/user/get',User.getUser)
route.post('/api/user/update',User.updateUser)
route.post('/api/user/getorder',User.getUserOrder)
route.post('/api/user/placeorder',User.placeOrder)
route.post('/api/user/cart',User.insertCart)
route.post('/api/user/removeitem',User.removeCart)
route.post('/api/user/getcart',User.getCart)
route.post('/api/user/address',User.getUserAddress)
route.post('/api/user/addaddress',User.addAddress)
route.post('/api/user/orderdetail',User.getOrderDetails)



   
route.post('/user/test',User.test)
route.post('/api/blog/create',User.createBlog)
route.post('/api/blog/delete',User.deleteBlog)
route.post('/api/blog/update',User.updateBlog)

route.post('/api/blog/upload/',upload.single("file"),User.test);   
  
route.post('/api/blog/forget/',User.forgetPasswordwithEmail);   
route.post('/api/blog/sendotp/',User.resendOtp);   
route.post('/api/blog/verify/',User.verifyOtp);   




module.exports = route;