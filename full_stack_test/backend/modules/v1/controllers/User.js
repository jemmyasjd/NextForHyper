
const { response } = require('express');
const code = require('../../../utilities/request-error-code');
const UserModel = require('../models/User-model');
const common = require('../../../utilities/common');
const middleware = require('../../../middlewares/validators');
const rule = require('../../../utilities/validationrules');


class User {
    async test(req, res) {
        try {
            if (!req.file) {
                return common.response(res, {
                    code: code.OPERATION_FAILED,
                    messages: req.language.no_file_uploaded || "No file uploaded",
                    data: {}
                });
            }
            
            const data = {
                filename: req.file.filename,
                path: `/uploads/${req.file.filename}`
            };

            return common.response(res, {
                code: code.SUCCESS,
                messages: req.language.success,
                data
            });
        } catch (err) {
            return common.response(res, {
                code: code.SERVER_ERROR,
                messages: req.language.error || "Server error",
                data: {}
            });
        }
    }

    async signup(req, res) {
        try {
            let request = req.body;
            let messagess = {
                required: req.language.required,
            };


            let new_rule;
            if (req.body.login_type == 'simple') {
                new_rule = rule.signup_simple
            }
            else {
                new_rule = rule.signup_social
            }

            if (middleware.checkValidationRules(req, res, request, new_rule, messagess)) {
                const response = await UserModel.signup(req, res);
                common.response(res, response);
            }

        }
        catch (err) {
            common.response(res, err);
        }
    }

    async login(req, res) {
        try {
            let request = req.body;
            let message = {
                required: req.language.required,
            };

            let new_rule;
            if (req.body.login_type == 'simple') {
                new_rule = rule.login_simple;
            } else {
                new_rule = rule.login_social;
            }

            if (middleware.checkValidationRules(req, res, request, new_rule, message)) {
                const response = await UserModel.login(req);
                common.response(res, response);
            }

        } catch (err) {
            common.response(res, err);
        }
    }

    async getGenre(req, res) {
        try {
            const response = await UserModel.getGenre(req, res);

            common.response(res, response);
        } catch (error) {
            common.response(res, error);

        }
    }

    async getMood(req, res) {
        try {
            const response = await UserModel.getMood(req, res);

            common.response(res, response);
        } catch (error) {
            common.response(res, error);

        }
    }

    async likeSong(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.likeSong, messages)) {
                const response = await UserModel.likeSong(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }

    async favSong(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.likeSong, messages)) {
                const response = await UserModel.favSong(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }

    async getFav(req, res) {
        try {
            const response = await UserModel.getFav(req, res);

            common.response(res, response);
        } catch (error) {
            common.response(res, error);

        }
    }

    async getSongs(req, res) {
        try {
            const response = await UserModel.getSongs(req, res);

            common.response(res, response);
        } catch (error) {
            common.response(res, error);

        }
    }

    async getAdminSongs(req, res) {
        try {
            const response = await UserModel.getAdminSongs(req, res);

            common.response(res, response);
        } catch (error) {
            common.response(res, error);

        }
    }

    async getStats(req, res) {
        try {
            const response = await UserModel.getStats(req, res);

            common.response(res, response);
        } catch (error) {
            common.response(res, error);

        }
    }

    async addSong(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.song, messages)) {
                const response = await UserModel.addSong(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }

    async updateSong(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.updateSong, messages)) {
                const response = await UserModel.updateSong(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }

    async deleteSong(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.deleteSong, messages)) {
                const response = await UserModel.deleteSong(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }







    async forgetPasswordwithEmail(req, res) {
        try {
            let request = req.body;

            let message = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.forgetPasswordwithEmail, message)) {
                const response = await UserModel.forgetPasswordwithEmail(req);
                common.response(res, response);
            }
        } catch (error) {
            common.response(res, error);
        }
    }

    async getProducts(req, res) {
        try {
            const response = await UserModel.getProducts(req, res);

            common.response(res, response);
        } catch (error) {
            common.response(res, error);

        }
    }

    async getCategory(req, res) {
        try {
            const response = await UserModel.getCategory(req, res);

            common.response(res, response);
        } catch (error) {
            common.response(res, error);

        }
    }

    async getCart(req, res) {
        try {
            const response = await UserModel.getCart(req, res);

            common.response(res, response);
        } catch (error) {
            common.response(res, error);

        }
    }

    async getOrders(req, res) {
        try {
            const response = await UserModel.getOrders(req, res);
            common.response(res, response);
        } catch (error) {
            common.response(res, error);
        }
    }


    async getUserOrder(req, res) {
        try {
            const response = await UserModel.getUserOrders(req, res);
            common.response(res, response);
        } catch (error) {
            common.response(res, error);
        }
    }

    async getUserAddress(req, res) {
        try {
            const response = await UserModel.getUserAddress(req, res);
            common.response(res, response);
        } catch (error) {
            common.response(res, error);
        }
    }

   

    async createProduct(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.product, messages)) {
                const response = await UserModel.createProduct(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }

    async addAddress(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.address, messages)) {
                const response = await UserModel.addAddress(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }


    async getUser(req, res) {
        try {
            const response = await UserModel.getUser(req, res);
            common.response(res, response);
        } catch (err) {
            common.response(res, err);
        }
    }

    async updateUser(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.updateUser, messages)) {
                const response = await UserModel.updateUser(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }

    async updateUserByAdmin(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.updateUserByAdmin, messages)) {
                const response = await UserModel.updateUserByAdmin(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }

    async updateOrderStatus(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.updateOrderStatus, messages)) {
                const response = await UserModel.updateOrderStatus(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }

    async placeOrder(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required
            };

            if (middleware.checkValidationRules(req, res, request, rule.placeOrder, messages)) {
                const response = await UserModel.placeOrder(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }

    async getOrderDetails(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required
            };

            if (middleware.checkValidationRules(req, res, request, rule.getOrderDetails, messages)) {
                const response = await UserModel.getOrderDetails(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }

    async getOrderDetailsAdmin(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required
            };

            if (middleware.checkValidationRules(req, res, request, rule.getOrderDetailsAdmin, messages)) {
                const response = await UserModel.getOrderDetailsAdmin(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }



    async insertCart(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required
            };

            if (middleware.checkValidationRules(req, res, request, rule.insertCart, messages)) {
                const response = await UserModel.insertCart(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }

    async removeCart(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required
            };

            if (middleware.checkValidationRules(req, res, request, rule.removeCart, messages)) {
                const response = await UserModel.removeCart(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }



    async getUserByAdmin(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.getUserByAdmins, messages)) {
                const response = await UserModel.getUserByAdmin(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }

    async blockUserByAdmin(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.getUserByAdmin, messages)) {
                const response = await UserModel.blockUserByAdmin(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }

    async deleteUserByAdmin(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.getUserByAdmin, messages)) {
                const response = await UserModel.deleteUserByAdmin(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }

    async updateProduct(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.updateProduct, messages)) {
                const response = await UserModel.updateProduct(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }




    async createBlog(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.blog, messages)) {
                const response = await UserModel.createBlog(req, res);
                common.response(res, response);
            }

        }
        catch (err) {
            common.response(res, err);
        }
    }

    async updateBlog(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.updateBlog, messages)) {
                const response = await UserModel.updateBlog(req, res);
                common.response(res, response);
            }

        }
        catch (err) {
            common.response(res, err);
        }
    }

    async deleteBlog(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };
            if (middleware.checkValidationRules(req, res, request, rule.deleteBlog, messages)) {
                const response = await UserModel.deleteBlog(req, res);
                common.response(res, response);
            }
        }
        catch (err) {
            common.response(res, err);
        }
    }


    async deleteProduct(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };

            if (middleware.checkValidationRules(req, res, request, rule.deleteProduct, messages)) {
                const response = await UserModel.deleteProduct(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }


    async resendOtp(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };
            if (middleware.checkValidationRules(req, res, request, rule.resendOtp, messages)) {
                const response = await UserModel.sendOtp(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }

    async verifyOtp(req, res) {
        try {
            let request = req.body;
            let messages = {
                required: req.language.required,
            };
            if (middleware.checkValidationRules(req, res, request, rule.verifyOtp, messages)) {
                const response = await UserModel.verifyOtp(req, res);
                common.response(res, response);
            }
        } catch (err) {
            common.response(res, err);
        }
    }



    async logout(req, res) {
        try {
            const response = await UserModel.logout(req, res);
            common.response(res, response);
        }
        catch (err) {
            common.response(res, err);
        }
    }





}

module.exports = new User();