
const { response } = require('express');
const code= require('../../../utilities/request-error-code');
const UserModel = require('../models/User-model');
const common = require('../../../utilities/common');
const middleware = require('../../../middlewares/validators');
const rule = require('../../../utilities/validationrules');


class User {
    test(req, res) {
        const result = common.encrypt(req.body)
       res.send(result)
    }

    async getBlog(req, res) {
        try {
            const response = await UserModel.getBlog(req, res);

            common.response(res, response);
        } catch (error) {
            common.response(res, error);

        }
    }

    async createBlog(req,res){
        try{
            let request = req.body;
            let messages = {
                required: req.language.required,
            };
        
            if (middleware.checkValidationRules(req, res, request, rule.blog, messages)){
                const response = await UserModel.createBlog(req,res);
                common.response(res, response);
            }

        }
        catch(err){
            common.response(res, err);
        }
    }

    async updateBlog(req,res){
        try{
            let request = req.body;
            let messages = {
                required: req.language.required,
            };
        
            if (middleware.checkValidationRules(req, res, request, rule.updateBlog, messages)){
                const response = await UserModel.updateBlog(req,res);
                common.response(res, response);
            }

        }
        catch(err){
            common.response(res, err);
        }
    }

    async deleteBlog(req,res){
        try{
            let request = req.body;
            let messages = {
                required: req.language.required,
            };
            if (middleware.checkValidationRules(req, res, request, rule.deleteBlog, messages)){
                const response = await UserModel.deleteBlog(req,res);
                common.response(res, response);
            }
        }
        catch(err){
            common.response(res, err);
        }
    }
   




}

module.exports = new User();