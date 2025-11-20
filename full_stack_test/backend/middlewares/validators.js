const { default: localizify } = require('localizify');
const { t } = require('localizify');
const en = require('../languages/en');
const ar = require('../languages/ar');
const Validator = require('Validator');
const connection = require('../config/database');
const common = require('../utilities/common');

let middleware = {

    bypassMethods: ["login", "signup","verify","sendotp","about","forget"],

    checkValidationRules: function (req, res, request, rules, message, keywords) {
        const v = Validator.make(request, rules, message, keywords);
        if (v.fails()) {
            const errors = v.getErrors();
            console.log(errors);

            let error = "";
            for (let key in errors) {
                error = errors[key][0];
                break;
            }

            let response_data = {
                code: "0",
                message: error,
            };
            response_data = common.encrypt(response_data)
            res.status(200).send(response_data);
            return false;
        } else {
            return true;
        }
    },

    send_response: function (req, res, code, message, data) {
        console.log(req.lang);

        this.getMessage(req.lang, message, function (translated_message) {
            console.log(translated_message);

            let response_data = {
                code: code,
                message: translated_message,
                data: data
            };

            res.status(200).send(response_data);
        });
    },

    getMessage: function (language, message, callback) {
        localizify
            .add('en', en)
            .add('ar', ar)
            .setLocale(language);
        console.log(message);

        let translatedMessage = t(message.keyword);

        if (message.content) {
            Object.keys(message.content).forEach(key => {
                translatedMessage = translatedMessage.replace(`{ ${key} }`, message.content[key]);
            });
        }

        callback(translatedMessage);
    },

    extractHeaderLanguage(req, res, callback) {
        let headerLang = (req.headers['accept-language'] !== undefined && req.headers['accept-language'] !== "")
            ? req.headers['accept-language']
            : 'en';

        req.lang = headerLang;
        req.language = (headerLang === 'en') ? en : ar;

        localizify.add('en', en).add('ar', ar).setLocale(req.lang);

        callback();
    },

    validateApiKey: function (req, res, callback) {
        try {
            let apiKey = req.headers['api-key']?.trim();
            // console.log("Received Encrypted API Key:", req.headers['api-key']);
    
            if (!apiKey || apiKey.length < 24) {
                console.log("API Key is missing.");
                // return res.status(401).json({ code: '0', message: req.language.header_key_value_incorrect });
                const result = common.encrypt({ code: '0', message: req.language.header_key_wrong })
                return res.status(401).send(result);
            }
    
            let decryptedApiKey = JSON.parse(common.decryptPlain(apiKey));
    
            if (!decryptedApiKey || decryptedApiKey.trim() !== process.env.API_KEY.trim()) {
                console.log("API Key mismatch.");
                const result = common.encrypt({ code: '0', message: req.language.header_key_wrong })
                // return res.status(401).json({ code: '0', message: req.language.header_key_wrong });
                return res.status(401).send(result);
            }

            // for simple 


            // if(apiKey !== process.env.API_KEY) {
            //     console.log("API Key mismatch.");
            //     const result = common.encrypt({ code: '0', message: req.language.header_key_value_incorrect })
            //     return res.status(401).send(result);
            //     // return res.status(401).json({ code: '0', message: req.language.header_key_value_incorrect });
            // }
    
            // console.log("API Key is valid.");
            callback();
        } catch (error) {
            console.error("Error in validateApiKey:", error);
            const result = common.encrypt({ code: '0', message: "Internal Server Error" })
            return res.status(500).send(result);
        }
    },
    
    

    // validateHeaderToken: function (req, res, callback) {

    //     let headertoken = (req.headers['token'] != undefined && req.headers['token'] != "") ? req.headers['token'] : '';

    //     let path_data = req.path.split("/");
    //     // console.log(path_data[2]);
    //     if (middleware.bypassMethods.indexOf(path_data[3]) === -1) {
    //         if (headertoken != "") {

    //             try {
                    
    //                 if (headertoken != "") {
    //                         connection.query("SELECT * FROM tbl_device u WHERE u.token = ? and u.is_active=1 and u.is_deleted=0", [headertoken], function (error, result) {
    //                             // console.log(result)
    //                             if (!error && result.length > 0) {
    //                                 req.user_id = result[0].user_id;
    //                                 console.log("User ID:", req.user_id);
    //                                 callback();
    //                             } else {
    //                                 response_data = {
    //                                     code: '0',
    //                                     message: req.language.header_authorization_token_error
    //                                 }
    //                                 // middleware.encryption(response_data, function (response) {
    //                                     res.status(401);
    
    //                                     res.send(common.encrypt(response_data));
    //                                 // });
    //                             }
    //                         });
                      
    //                 } else {
    //                     response_data = {
    //                         code: '0',
    //                         message: req.language.header_authorization_token_error
    //                     }
    //                     // middleware.encryption(response_data, function (response) {
    //                         res.status(401);
    //                         res.send(common.encrypt(response_data));

    //                         // res.send(response_data);
    //                     // });
    //                 }

    //             } catch (error) {
    //                 response_data = {
    //                     code: '0',
    //                     message: req.language.header_authorization_token_error
    //                 }
    //                 // middleware.encryption(response_data, function (response) {
    //                     res.status(401);
    //                     res.send(common.encrypt(response_data));

    //                     // res.send(response_data);
    //                 // });
    //             }

    //         } else {

    //             response_data = {
    //                 code: '0',
    //                 message: req.language.header_authorization_token_error
    //             }
    //             // middleware.encryption(response_data, function (response) {
    //                 res.status(401);
    //                 res.send(common.encrypt(response_data));

    //                 // res.send(response_data);
    //             // });
    //         }
    //     } else {
    //         callback();
    //     }
    // },

    // after encrytion descruption

    // validateHeaderToken: function (req, res, callback) {
    //     console.log("Header Token Validation Middleware Triggered");
    //     // console.log(req.headers)
    //     let headertoken = req.headers['token']?.trim() || '';
    //     let pathData = req.path.split("/");
    //     // console.log("Path Data:", pathData);
    
    //     // console.log("Received Encrypted Header Token:", headertoken);
    
    //     if (middleware.bypassMethods.includes(pathData[4])) {
    //         // console.log("Bypassing token validation for:", pathData[4]);
    //         return callback();
    //     }
    
    //     if (!headertoken || headertoken.length < 24) {
    //         console.log("Missing or empty Header Token.");
    //             const result = common.encrypt({ code: '0', message: req.language.header_authorization_token_error })
    //             return res.status(401).send(result);
    //         return res.status(401).json({ code: '0', message: req.language.header_authorization_token_error });
    //     }
    
    //     try {
    //         let decryptedToken = JSON.parse(common.decryptPlain(headertoken));
    //         console.log("Decrypted Header Token:", decryptedToken);
    
    //         if(pathData[3]==='driver'){
    //             // console.log(headertoken)
    //             connection.query("SELECT * FROM tbl_driver_device d join tbl_driver u on u.id = d.user_id WHERE d.token = ? and u.is_active=1 and u.is_deleted=0", [decryptedToken], function (error, result) {
    //                 // console.log(result)
    //                 if (!error && result.length > 0) {
    //                     req.user_id = result[0].user_id;
    //                     // console.log(req.user_id)
    //                     callback();
    //                 } else {
    //                     response_data = {
    //                         code: '0',
    //                         message: req.language.header_authorization_token_error
    //                     }
    //                     // middleware.encryption(response_data, function (response) {
    //                         res.status(401);

    //                         res.send(common.encrypt(response_data));
    //                     // });
    //                 }
    //             });
    //         }else{
    //             connection.query("SELECT * FROM tbl_device d join tbl_user u on u.id = d.user_id WHERE d.token = ? and u.is_active=1 and u.is_deleted=0", [decryptedToken], function (error, result) {
    //                 if (!error && result.length > 0) {
    //                     req.user_id = result[0].user_id;
    //                     callback();
    //                 } else {
    //                     response_data = {
    //                         code: '0',
    //                         message: req.language.header_authorization_token_error
    //                     }
    //                     // middleware.encryption(response_data, function (response) {
    //                         res.status(401);

    //                         res.send(common.encrypt(response_data));
    //                     // });
    //                 }
    //             });
    //         }
    //     } catch (error) {
    //         console.error("Decryption Error in validateHeaderToken:", error.message);
    //                         const result = common.encrypt({ code: '0', message: "Internal Server Error" })
    //                         return res.status(500).send(result);
    //         return res.status(500).json({ code: '0', message: "Internal Server Error" });
    //     }
    // },
    
     isAdmin(req, res, next) {
        if (req.role !== 'admin') {
            const result = common.encrypt({
                code: '0',
                message: req.language.access_denied
            });
            return res.status(401).send(result);
        }
        next();
      },

      isUser(req, res, next) {
        if (req.role !== 'user') {
            const result = common.encrypt({
                code: '0',
                message: req.language.access_denied
            });
            return res.status(401).send(result);
        }
        next();
      },

      
    validateHeaderToken: function (req, res, callback) {
        // console.log("Header Token Validation Middleware Triggered");

        const token = req.headers['token']?.trim();
        // console.log("Received Encrypted Header Token:", token);

        const pathData = req.path.split("/");
        const headertoken = token ? JSON.parse(common.decryptPlain(token)) : null;
      

        if (middleware.bypassMethods.includes(pathData[4])) {
            return callback();
        }

        if (!token || token.length < 24) {
            const result = common.encrypt({
                code: '0',
                message: req.language.header_authorization_token_error
            });
            return res.status(401).send(result);
        }
        
        try {
          const decoded = common.verifyToken(headertoken);
          req.user_id = decoded.id;
          req.role = decoded.role;
      
          connection.query("SELECT * FROM tbl_device d JOIN tbl_user u ON u.id = d.user_id WHERE d.token = ? AND u.is_active=1 AND u.is_deleted=0", [headertoken], function (error, result) {
            if (!error && result.length > 0 && (req.user_id === result[0].user_id)) {
              callback();
            } else {
              return res.status(401).json({ code: '0', message: req.language.header_authorization_token_error });
            }
          });
      
        } catch (err) {
            console.error("Error in validateHeaderToken:", err.message);
          return res.status(401).json({ code: '0', message: "Invalid or Expired Token" });
        }
      }
      

};

module.exports = middleware;
