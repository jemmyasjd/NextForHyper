const messages = require("../../../languages/en");
const code = require("../../../utilities/request-error-code");
const axios = require("axios");
const connection = require("../../../config/database");
const common = require("../../../utilities/common");
class UserModel {
  async getBlog(req, res) {
    try {
      const data = req.body.blog_id;
      let query;
      let condition;
      if (data !== undefined) {
        query =
          "SELECT * FROM tbl_blog WHERE id = ? and is_active=1 and is_deleted=0";
        condition = [data];
      } else {
        query = "SELECT * FROM tbl_blog WHERE is_active=1 and is_deleted=0";
        condition = [];
      }
      const [blog] = await connection.promise().query(query, condition);
      if (blog.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        };
      }
      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: { blog },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async createBlog(req, res) {
    try {
      let data = {};
      let query = "INSERT INTO tbl_blog SET ?";
      data = {
        title: req.body.title,
        content: req.body.content,
        tags: req.body.tags,
      };

      if (Object.values(data).some((value) => value === undefined)) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }
      const [insertBlog] = await connection.promise().query(query, data);
      if (insertBlog.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed,
        };
      }
      const responseData = {
        id: insertBlog.insertId,
        title: data.title,
        content: data.content,
        tags: data.tags,
      };
      return {
        code: code.SUCCESS,
        messages: req.language.success,
        data: responseData,
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async updateBlog(req, res) {
    try {
      let data = {};
      let query = "UPDATE tbl_blog SET ? WHERE id = ? and is_active=1 and is_deleted=0";
      const id = req.body.blog_id;
      if (id === undefined || id === null || id === "") {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        }
      }
      data = {
        title: req.body.title,
        content: req.body.content,
        tags: req.body.tags,
      }
      if (Object.values(data).some((value) => value === undefined)) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }
      const [updateBlog] = await connection.promise().query(query, [data, id]);
      if (updateBlog.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed,
        }
      }
      return {
        code: code.SUCCESS,
        messages: req.language.success,
        data : {
          id: id,
          title: data.title,
          content: data.content,
          tags: data.tags,
        }
      }

    }catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async deleteBlog(req, res) {
    try {
      let query = "UPDATE tbl_blog SET is_deleted = 1 WHERE id = ?";
      const data = req.body.blog_id;
      if (data === undefined || data === null || data === "") {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }
      const [deleteBlog] = await connection.promise().query(query, data);
      if (deleteBlog.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed,
        };
      }
      return { code: code.SUCCESS, messages: req.language.success };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }
}

module.exports = new UserModel();
