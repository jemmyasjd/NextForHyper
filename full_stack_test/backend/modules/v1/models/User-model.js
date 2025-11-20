const messages = require("../../../languages/en");
const code = require("../../../utilities/request-error-code");
const axios = require("axios");
const connection = require("../../../config/database");
const common = require("../../../utilities/common");
const Messages = require('../../../utilities/messages');



class UserModel {


  async signup(req, res) {
    try {
      let data = {};
      let query = "INSERT INTO tbl_user SET ?";

      if (req.body.login_type !== 'simple') {
        data = {
          social_id: req.body.social_id,
          login_type: req.body.login_type,
          email: req.body.email,
          mobile: req.body.mobile,
          is_verified: 1
        };
      } else {
        data = {
          // mobile: req.body.mobile,
          email: req.body.email,
          // address: req.body.address,
          name: req.body.name,
          bio: req.body.bio,
          gender: req.body.gender,

          // country_code: req.body.country_code,
          // login_type: req.body.login_type,
          // profile_image: req.body.profile_image
        };
        if (req.body.password !== undefined && req.body.password !== '') {
          data.password = common.encrypt(req.body.password);
        }
      }

      if (Object.values(data).some(value => value === undefined)) {
        return { code: code.REQUEST_ERROR, messages: req.language.missing_param };
      }

      const [existingUser] = await connection.promise().query('SELECT * FROM tbl_user WHERE email=? and is_deleted=0', [data.email]);
      if (existingUser.length > 0) {
        return { code: code.REQUEST_ERROR, messages: req.language.email_is_already_registered };
      }

      const [insertUser] = await connection.promise().query(query, data);
      if (insertUser.affectedRows === 0) {
        return { code: code.NOT_REGISTERED, messages: req.language.not_approved };
      }

      const token = common.generateToken({ id: insertUser.insertId, role: 'user' })

      let device_data = {
        // device_token: req.body.device_token,
        // device_type: req.body.device_type,
        // os_version: req.body.os_version,
        // app_version: req.body.app_version,
        token: token,
        user_id: insertUser.insertId
      };

      if (Object.values(device_data).some(value => value === undefined)) {
        return { code: code.REQUEST_ERROR, messages: req.language.missing_param };
      }

      const [insertDevice] = await connection.promise().query('INSERT INTO tbl_device SET ?', [device_data]);
      if (insertDevice.affectedRows === 0) {
        return { code: code.NOT_REGISTERED, messages: req.language.operation_failed };
      }

      if (req.body.latitude && req.body.longitude) {
        let locationData = {
          latitude: req.body.latitude,
          longitude: req.body.longitude
        };
        await connection.promise().query('UPDATE tbl_user SET ? WHERE id = ?', [locationData, device_data.user_id]);
      }

      let userdetail = data;
      userdetail.role = 'user'

      const responseData = {
        id: device_data.user_id,
        token: common.encrypt(device_data.token),
        user: userdetail,
      };

      // if (req.body.login_type === 'simple') {
      //   const otp = await this.sendOtp({
      //     body: {
      //       email: req.body.email,
      //       type: 'signup'
      //     },
      //     language: req.language
      //   });
      //   console.log("OTP sent successfully");
      //   console.log(otp)

      //   responseData.otp = otp.data;
      // }

      return {
        code: code.SUCCESS,
        messages: req.language.success,
        data: responseData
      };

    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message
      };
    }
  }

  async login(req, res) {
    try {
      let select_query = "";
      let conditions = [];
      const data = {
      };

      if (!req.body.login_type || req.body.login_type === undefined) {
        return { code: code.REQUEST_ERROR, messages: req.language.missing_param };
      }

      if (req.body.loginid !== undefined) {
        data.loginid = req.body.loginid;
      }

      if (req.body.password !== undefined) {
        data.password = common.encrypt(req.body.password);
      }

      if (Object.values(data).some(value => value === undefined)) {
        return { code: code.REQUEST_ERROR, messages: req.language.missing_param };
      }

      if (req.body.login_type === 'simple') {
        select_query = `SELECT *
                        FROM tbl_user 
                        WHERE email = ?
                        AND password = ?`;
        conditions = [data.loginid, data.password];
      } else {
        select_query = `SELECT *, id AS user_id, CONCAT(?, profile_image) as IMG
                        FROM tbl_user 
                        WHERE social_id = ? 
                        AND login_type = ? AND email = ?`;
        conditions = [constant.profile_image, req.body.social_id, req.body.login_type, req.body.loginid];
      }

      const [rows] = await connection.promise().query(select_query, conditions);

      if (rows.length === 0) {
        return { code: code.NO_DATA_FOUND, messages: req.language.login_invalid_credential };
      }

      let userDetails = rows[0];

      // console.log(userDetails);


      if (userDetails.is_active === 0 && userDetails.is_deleted === 0) {
        return { code: code.INACTIVE_ACCOUNT, messages: req.language.account_is_deactivated };
      }
      if (userDetails.is_deleted === 1) {
        return { code: code.INACTIVE_ACCOUNT, messages: req.language.account_is_deleted };
      }

      let deviceData = {
        // device_token: req.body.device_token,
        // device_type: req.body.device_type,
        // os_version: req.body.os_version,
        // app_version: req.body.app_version,
        token: common.generateToken({ id: userDetails.id, role: userDetails.role || 'user' })
      };

      if (Object.values(deviceData).some(value => value === undefined)) {
        return { code: code.REQUEST_ERROR, messages: req.language.missing_param };
      }

      const [updateResult] = await connection.promise().query('UPDATE tbl_device SET ? WHERE user_id = ?', [deviceData, userDetails.id]);
      if (updateResult.affectedRows === 0) {
        return { code: code.REQUEST_ERROR, message: req.language.operation_failed };
      }

      if (req.body.latitude && req.body.longitude) {
        let locationData = {
          latitude: req.body.latitude,
          longitude: req.body.longitude
        };
        await connection.promise().query('UPDATE tbl_user SET ? WHERE id = ?', [locationData, userDetails.id]);
      }

      rows[0].token = common.encrypt(deviceData.token);

      // if (userDetails.is_verified === 0) {
      //   return { code: code.OTP_NOT_VERIFIED, messages: req.language.not_verified_2, data: { token: deviceData.token } };
      // }

      // common.sendEmailOTP(rows[0].email, `Welcome ${rows[0].name}`, welcome, callback, req);

      return { code: code.SUCCESS, messages: req.language.login_success, data: rows[0] };

    } catch (err) {
      return { code: code.OPERATION_FAILED, message: err.message };
    }
  }


  async getGenre(req, res) {
    try {
      const query = "SELECT * FROM tbl_genre where is_active=1 and is_deleted=0";

      const [genre] = await connection.promise().query(query);

      if (genre.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: { genre },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async getMood(req, res) {
    try {
      const query = "SELECT * FROM tbl_mood where is_active=1 and is_deleted=0";

      const [mood] = await connection.promise().query(query);

      if (mood.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        data: { mood },
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: { mood },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async likeSong(req, res) {
    try {
      const { song_id } = req.body;
      const user_id = req.user_id;

      if (!user_id || !song_id) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      const checkQuery = `SELECT id, is_liked FROM tbl_like WHERE user_id = ? AND song_id = ? AND is_deleted = 0`;
      const [likes] = await connection.promise().query(checkQuery, [user_id, song_id]);

      if (likes.length > 0) {
        const likeStats = likes[0].is_liked === 1 ? 0 : 1;
        const updateQuery = `UPDATE tbl_like SET is_liked = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
        const [updateResult] = await connection.promise().query(updateQuery, [likeStats, likes[0].id]);

        if (updateResult.affectedRows === 0) {
          return {
            code: code.OPERATION_FAILED,
            messages: req.language.operation_failed,
          };
        }

        return {
          code: code.SUCCESS,
          messages: likeStats === 1 ? req.language.song_liked : req.language.song_disliked,
          data: { song_id, is_liked: likeStats },
        };
      } else {
        const insertQuery = `INSERT INTO tbl_like (user_id, song_id, is_liked) VALUES (?, ?, 1)`;
        const [insertResult] = await connection.promise().query(insertQuery, [user_id, song_id]);

        if (insertResult.affectedRows === 0) {
          return {
            code: code.OPERATION_FAILED,
            messages: req.language.operation_failed,
          };
        }

        return {
          code: code.SUCCESS,
          messages: req.language.song_liked,
          data: { song_id, is_liked: 1 },
        };
      }
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async favSong(req, res) {
    try {
      const { song_id } = req.body;
      const user_id = req.user_id;

      if (!user_id || !song_id) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      const checkQuery = `SELECT id, is_fav FROM tbl_wishlist WHERE user_id = ? AND song_id = ? AND is_deleted = 0 and is_active=1`;
      const [wishlist] = await connection.promise().query(checkQuery, [user_id, song_id]);

      if (wishlist.length > 0) {
        const favStatus = wishlist[0].is_fav === 1 ? 0 : 1;
        const updateQuery = `UPDATE tbl_wishlist SET is_fav = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
        const [updateResult] = await connection.promise().query(updateQuery, [favStatus, wishlist[0].id]);

        if (updateResult.affectedRows === 0) {
          return {
            code: code.OPERATION_FAILED,
            messages: req.language.operation_failed,
          };
        }

        return {
          code: code.SUCCESS,
          messages: req.language.success,
          data: { song_id, is_fav: favStatus },
        };
      } else {
        const insertQuery = `INSERT INTO tbl_wishlist (user_id, song_id, is_fav) VALUES (?, ?, 1)`;
        const [insertResult] = await connection.promise().query(insertQuery, [user_id, song_id]);

        if (insertResult.affectedRows === 0) {
          return {
            code: code.OPERATION_FAILED,
            messages: req.language.operation_failed,
          };
        }

        return {
          code: code.SUCCESS,
          messages: req.language.song_favorited,
          data: { song_id, is_fav: 1 },
        };
      }
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async getFav(req, res) {
    try {
      const user_id = req.user_id;

      if (!user_id) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      const query = `
        SELECT s.* FROM tbl_wishlist w JOIN tbl_song s ON s.id = w.song_id WHERE w.is_active = 1 AND w.is_deleted = 0 AND w.is_fav = 1 AND w.user_id = ? and s.is_active=1 and s.is_deleted=0
      `;
      const [favorites] = await connection.promise().query(query, [user_id]);

      if (favorites.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
          data : { favorites }
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: { favorites },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async getSongs(req, res) {
    try {
      const { genre_id, mood_id, trending, search } = req.body;
      let query = `
        SELECT s.*, 
               (SELECT g.name FROM tbl_genre g WHERE g.id = s.genre_id) AS genre_name,
               (SELECT m.name FROM tbl_mood m WHERE m.id = s.mood_id) AS mood_name,
               case when EXISTS (SELECT 1 from tbl_like l where l.song_id = s.id and l.user_id=? and l.is_liked=1) then true ELSE false end as is_liked,
               case when EXISTS (SELECT 1 from tbl_wishlist w where w.song_id = s.id and w.user_id=? and w.is_fav=1) then true ELSE false end as is_fav
        FROM tbl_song s 
        WHERE s.is_active = 1 AND s.is_deleted = 0
      `;
      let condition = [req.user_id,req.user_id];

      if (genre_id !== undefined) {
        query += " AND s.genre_id = ?";
        condition.push(genre_id);
      }

      if (mood_id !== undefined) {
        query += " AND s.mood_id = ?";
        condition.push(mood_id);
      }

      if (search !== undefined) {
        query += " AND (s.artist LIKE ? or s.name like ?)";
        condition.push(`%${search}%`);
        condition.push(`%${search}%`);
      }

      if (trending) {
        query += " ORDER BY s.total_likes DESC";
      }

      const [songs] = await connection.promise().query(query, condition);

      if (songs.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
          data :{ songs }
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: { songs },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async getAdminSongs(req, res) {
    try {
      const { genre_id, mood_id, trending, search,song_id } = req.body;
      let query = `
        SELECT s.*, 
               (SELECT g.name FROM tbl_genre g WHERE g.id = s.genre_id) AS genre_name,
               (SELECT m.name FROM tbl_mood m WHERE m.id = s.mood_id) AS mood_name,
               case when EXISTS (SELECT 1 from tbl_like l where l.song_id = s.id and l.user_id=? and l.is_liked=1) then true ELSE false end as is_liked,
               case when EXISTS (SELECT 1 from tbl_wishlist w where w.song_id = s.id and w.user_id=? and w.is_fav=1) then true ELSE false end as is_fav
        FROM tbl_song s 
        WHERE s.total_likes>=0 
      `;
      let condition = [req.user_id,req.user_id];

      if (song_id !== undefined) {
        query += " AND s.id = ?";
        condition.push(song_id);
      }


      if (genre_id !== undefined) {
        query += " AND s.genre_id = ?";
        condition.push(genre_id);
      }

      if (mood_id !== undefined) {
        query += " AND s.mood_id = ?";
        condition.push(mood_id);
      }

      if (search !== undefined) {
        query += " AND (s.artist LIKE ? or s.name like ?)";
        condition.push(`%${search}%`);
        condition.push(`%${search}%`);
      }

      if (trending) {
        query += " ORDER BY s.total_likes DESC";
      }

      const [songs] = await connection.promise().query(query, condition);

      if (songs.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
          data :{ songs }
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: { songs },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }


  async getStats(req, res) {
    try {
      const query = `SELECT s.*,COUNT(w.song_id) as total_fav,(SELECT g.name FROM tbl_genre g WHERE g.id = s.genre_id) AS genre_name,
      (SELECT m.name FROM tbl_mood m WHERE m.id = s.mood_id) AS mood_name from tbl_wishlist w join tbl_song s on s.id=w.song_id where w.is_active=1 and w.is_deleted=0 and w.is_fav=1 and s.is_active=1 and s.is_deleted=0 GROUP by w.song_id ORDER by total_fav desc limit 3;`;

      const [mostfav] = await connection.promise().query(query);

      const [songs] = await connection.promise().query(`select *,(SELECT g.name FROM tbl_genre g WHERE g.id = s.genre_id) AS genre_name,
      (SELECT m.name FROM tbl_mood m WHERE m.id = s.mood_id) AS mood_name from tbl_song s where is_active=1 and is_deleted=0 order by total_likes desc`);

      if (songs.length === 0 && mostfav.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        data: { songs, mostfav },
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: { songs, mostfav },
      }
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async addSong(req, res) {
    try {
      let data = {
        name: req.body.name,
        artist: req.body.artist,
        genre_id: req.body.genre_id,
        mood_id: req.body.mood_id,
        image_url: req.body.image_url,
        preview_url: req.body.preview_url,
      };

      if (Object.values(data).some(value => value === undefined || value === null)) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      let query = "INSERT INTO tbl_song SET ?";
      const [insertSong] = await connection.promise().query(query, data);

      if (insertSong.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed,
        };
      }

      const responseData = {
        id: insertSong.insertId,
        ...data,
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

  async updateSong(req, res) {
    try {
      let data = {};
      let query = "UPDATE tbl_song SET ? WHERE id = ? AND is_active=1 AND is_deleted=0";
      const id = req.body.song_id;

      if (id === undefined || id === null || id === "") {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      data = {
        name: req.body.name,
        artist: req.body.artist,
        genre_id: req.body.genre_id,
        mood_id: req.body.mood_id,
        image_url: req.body.image_url,
        preview_url: req.body.preview_url,
      };

      if (Object.values(data).some((value) => value === undefined)) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      const [song] = await connection.promise().query("select * from tbl_song where is_active=1 and is_deleted=0 and id=?", id);

      if (song.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        }
      }
      
      const [update] = await connection.promise().query(query, [data, id]);
      if (update.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed,
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.success,
        data: {
          id: id,
          ...data,
        },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }


  // async deleteSong(req, res) {
  //   try {
  //     let query = "UPDATE tbl_song SET is_deleted = 1 WHERE id = ? and is_active=1";
  //     const id = req.body.song_id;

  //     if (id === undefined || id === null || id === "") {
  //       return {
  //         code: code.REQUEST_ERROR,
  //         messages: req.language.missing_param,
  //       };
  //     }

  //     const [song] = await connection.promise().query("select * from tbl_song where is_active=1 and is_deleted=0 and id=?", id);

  //     if (song.length === 0) {
  //       return {
  //         code: code.NO_DATA_FOUND,
  //         messages: req.language.no_data_found,
  //       }
  //     }

  //     const [result] = await connection.promise().query(query, id);
  //     if (result.affectedRows === 0) {
  //       return {
  //         code: code.OPERATION_FAILED,
  //         messages: req.language.operation_failed,
  //       };
  //     }

  //     return {
  //       code: code.SUCCESS,
  //       messages: req.language.success,
  //     };
  //   } catch (err) {
  //     return {
  //       code: code.OPERATION_FAILED,
  //       message: err.message,
  //     };
  //   }
  // }

  async deleteSong(req, res) {
    try {
      const { song_id } = req.body;
      const user_id = req.user_id;

      if (!user_id || !song_id) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      const checkQuery = `SELECT id, is_deleted FROM tbl_song WHERE id = ? AND is_active = 1`;
      const [song] = await connection.promise().query(checkQuery, [song_id]);

      if (song.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        };
      }

      const deleteStatus = song[0].is_deleted === 1 ? 0 : 1;
      const updateQuery = `UPDATE tbl_song SET is_deleted = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
      const [updateResult] = await connection.promise().query(updateQuery, [deleteStatus, song_id]);

      if (updateResult.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed,
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.success,
        data: { song_id, is_deleted: deleteStatus },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }





  async getCategory(req, res) {
    try {
      const query = "SELECT * FROM tbl_category where is_active=1 and is_deleted=0";

      const [categories] = await connection.promise().query(query);

      if (categories.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        data: { categories },

        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: { categories },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }


  async getProducts(req, res) {
    try {
      const { search, category, price_start, price_end, product_id } = req.body;
      let query = ``;
      let condition = []
      if (product_id !== undefined) {

        query = "SELECT *,(SELECT c.name from tbl_category c WHERE c.id = p.category ) as cat_name,case when EXISTS (SELECT 1 from tbl_cart c where c.product_id = p.id and c.user_id=?) then true ELSE false end as is_added FROM tbl_product p WHERE id=? and is_active=1 and is_deleted=0";
        condition = [req.user_id, product_id];
      }
      else {
        query = "SELECT *,(SELECT c.name from tbl_category c WHERE c.id = p.category ) as cat_name,case when EXISTS (SELECT 1 from tbl_cart c where c.product_id = p.id and c.user_id=?) then true ELSE false end as is_added FROM tbl_product p WHERE is_active=1 and is_deleted=0";
        condition = [req.user_id];
      }

      if (search !== undefined) {
        query += " AND name LIKE ?";
        condition.push(`%${search}%`);
      }

      if (category !== undefined) {
        query += " AND category = ?";
        condition.push(category);
      }

      if (price_start !== undefined) {
        query += " AND price >= ?";
        condition.push(price_start);
      }

      if (price_end !== undefined) {
        query += " AND price <= ?";
        condition.push(price_end);
      }

      const [products] = await connection.promise().query(query, condition);

      if (products.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: { products },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async getOrders(req, res) {
    try {
      let query = "SELECT o.*,u.name,u.email FROM tbl_order o join tbl_user u on u.id=o.user_id WHERE o.is_deleted = 0 AND o.is_active = 1;";
      const [orders] = await connection.promise().query(query);

      if (orders.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: { orders },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async getUserOrders(req, res) {
    try {
      if (!req.user_id) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      let query = "SELECT * FROM tbl_order WHERE user_id = ? AND is_deleted = 0 AND is_active = 1";
      const [orders] = await connection.promise().query(query, [req.user_id]);

      if (orders.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: { orders },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async getUserAddress(req, res) {
    try {
      if (!req.user_id) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      let query = "SELECT * FROM tbl_address WHERE user_id = ? and is_active = 1 and is_deleted = 0";
      const [address] = await connection.promise().query(query, [req.user_id]);

      if (address.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: { address },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }




  async createProduct(req, res) {
    try {
      let data = {
        image: req.body.image,
        name: req.body.name,
        description: req.body.description,
        price: req.body.price,
        category: req.body.category,
      };

      if (Object.values(data).some(value => value === undefined || value === null)) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      let query = "INSERT INTO tbl_product SET ?";
      const [insertProduct] = await connection.promise().query(query, data);

      if (insertProduct.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed,
        };
      }

      const responseData = {
        id: insertProduct.insertId,
        ...data,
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

  // using the above fuction as a refernce give me the function to add song using the belpw table : 


  async addAddress(req, res) {
    try {
      let data = {
        address: req.body.address,
        area: req.body.area,
        number: req.body.number,
        block: req.body.block,
        road: req.body.road,
        user_id: req.user_id,
        type: req.body.type || "home",
      };

      if (Object.values(data).some(v => v === undefined || v === null)) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      let query = "INSERT INTO tbl_address SET ?";
      const [insertAddress] = await connection.promise().query(query, data);

      if (insertAddress.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed,
        };
      }

      const responseData = {
        id: insertAddress.insertId,
        ...data,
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


  async placeOrder(req, res) {
    try {
      let data = {
        user_id: req.user_id,
        pay_type: req.body.pay_type,
        total_price: req.body.total_price,
        address: req.body.address,
        o_no: common.generateOrderNumber(),
      };

      if (Object.values(data).some(value => value === undefined || value === '')) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param
        };
      }

      const cartQuery = `
            SELECT * FROM tbl_cart 
            WHERE user_id = ? AND is_active = 1 AND is_deleted = 0
        `;
      const [cartItems] = await connection.promise().query(cartQuery, [data.user_id]);

      if (cartItems.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found
        };
      }

      const addcheck = `select * from tbl_address where id = ? and user_id = ? and is_active=1 and is_deleted=0`;
      const [address] = await connection.promise().query(addcheck, [data.address, data.user_id]);

      if (address.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_address
        }
      }





      const orderQuery = `
            INSERT INTO tbl_order (user_id, pay_type, total_price, address, o_no) 
            VALUES (?, ?, ?, ?, ?)
        `;
      const [orderResult] = await connection.promise().query(orderQuery, [
        data.user_id,
        data.pay_type,
        data.total_price,
        data.address,
        data.o_no,
      ]);

      if (orderResult.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed
        };
      }

      const orderId = orderResult.insertId;

      const orderItemsData = [];

      for (const item of cartItems) {
        const productQuery = `SELECT * FROM tbl_product WHERE id = ?`;
        const [productRows] = await connection.promise().query(productQuery, [item.product_id]);

        if (productRows.length === 0) {
          return {
            code: code.NO_DATA_FOUND,
            messages: req.language.no_data_found
          };
        }

        orderItemsData.push({
          order_id: orderId,
          p_id: item.product_id,
          quantity: item.quantity,
          p_details: JSON.stringify(productRows[0])
        });
      }

      const orderItemsQuery = `
        INSERT INTO tbl_order_items (order_id, p_id, quantity, p_details) 
        VALUES ?
        `;

      await connection.promise().query(orderItemsQuery, [orderItemsData.map(item => [
        item.order_id,
        item.p_id,
        item.quantity,
        item.p_details
      ])]);

      const clearCartQuery = `
            DELETE FROM tbl_cart 
            WHERE user_id = ?
        `;
      await connection.promise().query(clearCartQuery, [data.user_id]);

      const responseData = {
        orderId,
        orderNo: data.o_no
      };

      return {
        code: code.SUCCESS,
        messages: req.language.order_placed_successfully,
        data: responseData
      };

    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message
      };
    }
  }

  async updateProduct(req, res) {
    try {
      let data = {};
      let query = "UPDATE tbl_product SET ? WHERE id = ? and is_active=1 and is_deleted=0";
      const id = req.body.product_id;

      if (id === undefined || id === null || id === "") {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      data = {
        image: req.body.image,
        name: req.body.name,
        description: req.body.description,
        price: req.body.price,
        category: req.body.category,
      };

      if (Object.values(data).some((value) => value === undefined)) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      const [update] = await connection.promise().query(query, [data, id]);
      if (update.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed,
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.success,
        data: {
          id: id,
          ...data,
        },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }














  async sendOtp(req, res) {
    try {
      const { email, number: mobile, type } = req.body;

      if ((!email || email.trim() === "") && (!mobile || mobile.trim() === "")) {
        return { code: code.REQUEST_ERROR, messages: req.language.email_mobile };
      }

      const otp = common.generateOtp();
      console.log("Generated OTP:", otp);

      const checkQuery = 'SELECT id FROM tbl_verify WHERE (email = ? OR number = ?) AND type=?';
      const [rows] = await connection.promise().query(checkQuery, [email, mobile, type]);

      if (rows.length > 0) {
        const updateQuery = 'UPDATE tbl_verify SET otp = ?, updated_at = CURRENT_TIMESTAMP WHERE (email = ? OR number = ?) AND type=?';
        const [updateResult] = await connection.promise().query(updateQuery, [otp, email, mobile, type]);

        if (updateResult.affectedRows === 0) {
          console.warn("OTP not updated for email/mobile:", email || mobile);
          return { code: code.OTP_NOT_UPDATED, messages: req.language.operation_failed };
        }

        console.log("OTP successfully updated for email/mobile:", email || mobile);
      } else {
        const insertQuery = 'INSERT INTO tbl_verify (email, number, otp, type) VALUES (?, ?, ?, ?)';
        const [insertResult] = await connection.promise().query(insertQuery, [email || null, mobile || null, otp, type]);

        if (insertResult.affectedRows === 0) {
          return { code: code.OTP_NOT_INSERTED, messages: req.language.operation_failed };
        }

        console.log("OTP successfully inserted for email/mobile:", email || mobile);
      }

      const otpsendcontent = Messages.generateOtpEmail(otp);
      common.sendEmailOTP(email, `${type} OTP`, otpsendcontent, res, req);
      return {
        code: code.SUCCESS,
        messages: req.language.success,
        data: { otp }
      };

    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        messages: err.sqlMessage || err.message
      };
    }
  }

  async verifyOtp(req, res) {
    try {
      const { email, number: mobile, otp, type } = req.body;

      if ((!email || email.trim() === "") && (!mobile || mobile.trim() === "")) {
        return { code: code.REQUEST_ERROR, messages: req.language.email_mobile };
      }

      if (!otp || otp.trim() === "") {
        return { code: code.REQUEST_ERROR, messages: req.language.enter_otp };
      }

      let selectQuery = "";
      let queryParams = [];

      if (email) {
        selectQuery = 'SELECT * FROM tbl_verify WHERE email = ? AND otp = ? AND type = ?';
        queryParams = [email, otp, type];
      } else if (mobile) {
        selectQuery = 'SELECT * FROM tbl_verify WHERE number = ? AND otp = ? AND type = ?';
        queryParams = [mobile, otp, type];
      }

      const [rows] = await connection.promise().query(selectQuery, queryParams);

      if (rows.length === 0) {
        return {
          code: code.OTP_NOT_VERIFIED,
          messages: req.language.incorrect_otp
        };
      }

      if (type === "forget") {
        return {
          code: code.SUCCESS,
          messages: req.language.otp_verified_successfully
        };
      }

      let updateQuery = "";
      let updateParams = [];

      if (email) {
        updateQuery = 'UPDATE tbl_user SET is_verified = 1 WHERE email = ? AND is_active = 1 AND is_deleted = 0';
        updateParams = [email];
      } else if (mobile) {
        updateQuery = 'UPDATE tbl_user SET is_verified = 1 WHERE mobile = ? AND is_active = 1 AND is_deleted = 0';
        updateParams = [mobile];
      }

      const [updateResult] = await connection.promise().query(updateQuery, updateParams);

      return {
        code: code.SUCCESS,
        messages: req.language.otp_verified_successfully
      };

    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        messages: err.sqlMessage || err.message
      };
    }
  }

  async getUser(req, res) {
    try {
      const id = req.user_id;

      if (!id || isNaN(id)) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }
      let query = "SELECT id, name, email,password, bio, gender FROM tbl_user WHERE id=? AND is_deleted=0 AND is_active=1";
      const [user] = await connection.promise().query(query, [id]);

      if (user.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        };
      }

      user[0].password = JSON.parse(common.decryptPlain(user[0].password))
      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: { user: user[0] },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async updateUser(req, res) {
    try {
      const id = req.user_id;

      if (!id || isNaN(id)) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      let data = {
        name: req.body.name,
        email: req.body.email,
        password: req.body.password,
        bio: req.body.bio,
        gender: req.body.gender,
      };

      if (req.body.password !== undefined) {
        data.password = common.encrypt(req.body.password);
      }




      if (Object.values(data).some((value) => value === undefined)) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      let query = "UPDATE tbl_user SET ? WHERE id = ? AND is_deleted=0 AND is_active=1";
      const [update] = await connection.promise().query(query, [data, id]);

      if (update.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed,
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.success,
        data: {
          id: id,
          ...data,
        },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }


  async getUserByAdmin(req, res) {
    try {
      const id = req.body.user_id;

      let query, params;

      if (id) {
        query = `SELECT * FROM tbl_user WHERE id=? AND role='user'`;
        params = [id];
      } else {
        query = `SELECT * FROM tbl_user WHERE role='user'`;
        params = [];
      }

      const [users] = await connection.promise().query(query, params);

      if (users.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: id ? { user: users[0] } : { users },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async blockUserByAdmin(req, res) {
    try {
      const id = req.body.user_id;

      if (!id) {
        return {
          code: code.INVALID_REQUEST,
          messages: req.language.missing_user_id,
        };
      }

      const checkQuery = `SELECT id,is_active FROM tbl_user WHERE id = ?  AND role = 'user'`;
      const [users] = await connection.promise().query(checkQuery, [id]);

      if (users.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        };
      }

      const newActive = users[0].is_active === 1 ? 0 : 1;


      const updateQuery = `UPDATE tbl_user SET is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
      const [result] = await connection.promise().query(updateQuery, [newActive, id]);

      if (result.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed,
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.user_blocked,
        data: { user_id: id },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async deleteUserByAdmin(req, res) {
    try {
      const id = req.body.user_id;

      if (!id) {
        return {
          code: code.INVALID_REQUEST,
          messages: req.language.missing_user_id,
        };
      }

      const checkQuery = `SELECT id,is_deleted FROM tbl_user WHERE id = ? AND role = 'user'`;
      const [users] = await connection.promise().query(checkQuery, [id]);

      if (users.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        };
      }


      const newDeleted = users[0].is_deleted === 1 ? 0 : 1;


      const updateQuery = `UPDATE tbl_user SET is_deleted = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
      const [result] = await connection.promise().query(updateQuery, [newDeleted, id]);

      if (result.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed,
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.user_deleted,
        data: { user_id: id },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }


  async updateUserByAdmin(req, res) {
    try {
      const id = req.body.user_id;

      if (!id || isNaN(id)) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      let data = {
        name: req.body.name,
        email: req.body.email,
        bio: req.body.bio,
        gender: req.body.gender,
      };

      if (req.body.password !== undefined) {
        data.password = common.encrypt(req.body.password);
      }

      if (Object.values(data).some((value) => value === undefined)) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      let query = "UPDATE tbl_user SET ? WHERE id = ? AND is_deleted=0 AND is_active=1";
      const [update] = await connection.promise().query(query, [data, id]);

      if (update.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed,
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.success,
        data: {
          id: id,
          ...data,
        },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }





  async forgetPasswordwithEmail(req, res) {
    try {
      const { email } = req.body;

      if (!email) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param
        };
      }

      const [userResult] = await connection.promise().query(
        `SELECT name FROM tbl_user WHERE email = ? and is_active=1 and is_deleted=0`,
        [email]
      );

      if (userResult.length === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.user_not_found
        };
      }

      const user = userResult[0];
      const token = common.generateToken(32);
      const emailContent = Messages.generatePasswordResetEmail(user.name, token);

      const [insertResult] = await connection.promise().query(
        'INSERT INTO tbl_password_reset (email, token) VALUES (?, ?)',
        [email, token]
      );

      if (insertResult.affectedRows === 0) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.operation_failed
        };
      }

      common.sendEmailOTP(email, `Reset Your Password`, emailContent, (emailErr) => {
        if (emailErr) {
          reject(emailErr);
        } else {
          resolve();
        }
      }, req);

      return {
        code: code.SUCCESS,
        messages: req.language.reset_email
      };

    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message
      };
    }
  }

  // async login(req, res) {
  //   try {
  //     const data = {
  //       email: req.body.email,
  //       password: req.body.password ? common.encrypt(req.body.password) : undefined
  //     };


  //     const query = `SELECT *  FROM tbl_user 
  //                           WHERE email=?
  //                           and password=?`;
  //     const conditions = [req.body.email, data.password];

  //     const [rows] = await connection.promise().query(query, conditions);
  //     if (rows.length === 0) {
  //       return { code: code.NO_DATA_FOUND, messages: req.language.login_invalid_credential };
  //     }

  //     let userDetails = rows[0];
  //     if (userDetails.is_active === 0 && userDetails.is_deleted === 0) {
  //       return { code: code.INACTIVE_ACCOUNT, messages: req.language.account_is_deactivated };
  //     }
  //     if (userDetails.is_deleted === 1) {
  //       return { code: code.INACTIVE_ACCOUNT, messages: req.language.account_is_deleted };
  //     }
  //     userDetails.token = common.generateToken(40);
  //     await connection.promise().query('UPDATE tbl_user SET token=? WHERE email = ?', [userDetails.token, data.email]);
  //     return { code: code.SUCCESS, messages: req.language.login_success, data: userDetails };

  //   } catch (err) {
  //     return {
  //       code: code.OPERATION_FAILED,
  //       message: err.message
  //     };
  //   }
  // }



  async insertCart(req, res) {
    try {
      let data = {};
      const { product_id, quantity } = req.body;
      const user_id = req.user_id

      if (!user_id || !product_id || !quantity) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      const checkQuery = "SELECT * FROM tbl_cart WHERE user_id = ? AND product_id = ? AND is_deleted = 0 AND is_active = 1";
      const [check] = await connection.promise().query(checkQuery, [user_id, product_id]);

      if (check.length > 0) {
        const updateQuery = "UPDATE tbl_cart SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?";
        const [update] = await connection.promise().query(updateQuery, [quantity, check[0].id]);

        if (update.affectedRows === 0) {
          return {
            code: code.OPERATION_FAILED,
            messages: req.language.operation_failed,
          };
        }

        return {
          code: code.SUCCESS,
          messages: req.language.success,
          data: {
            id: check[0].id,
            user_id,
            product_id,
            quantity,
          },
        };
      } else {
        const insertQuery = "INSERT INTO tbl_cart SET ?";
        data = {
          user_id,
          product_id,
          quantity,
        };
        const [insert] = await connection.promise().query(insertQuery, data);

        if (insert.affectedRows === 0) {
          return {
            code: code.OPERATION_FAILED,
            messages: req.language.operation_failed,
          };
        }

        return {
          code: code.SUCCESS,
          messages: req.language.success,
          data: {
            id: insert.insertId,
            user_id,
            product_id,
            quantity,
          },
        };
      }
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async removeCart(req, res) {
    try {
      const { product_id } = req.body;
      const user_id = req.user_id;

      if (!user_id || !product_id) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      const checkQuery = "SELECT * FROM tbl_cart WHERE user_id = ? AND product_id = ?";
      const [check] = await connection.promise().query(checkQuery, [user_id, product_id]);

      if (check.length === 0) {
        return {
          code: code.NOT_FOUND,
          messages: req.language.not_found,
        };
      }

      const deleteQuery = "DELETE FROM tbl_cart WHERE id = ?";
      const [remove] = await connection.promise().query(deleteQuery, [check[0].id]);

      if (remove.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed,
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.success,
        data: {
          id: check[0].id,
          user_id,
          product_id,
        },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }


  async getCart(req, res) {
    try {
      const user_id = req.user_id;

      if (!user_id) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      const [items] = await connection.promise().query(
        `SELECT c.quantity as quantity, p.name, p.image, p.price, (p.price * c.quantity) as total,p.id as product_id
         FROM tbl_cart c 
         JOIN tbl_product p ON p.id = c.product_id 
         WHERE c.is_active=1 AND c.is_deleted=0 AND p.price IS NOT NULL AND c.user_id = ?`,
        [user_id]
      );

      if (items.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        };
      }

      let total = 0;
      items.forEach(i => {
        total += parseFloat(i.total);
      });

      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: {
          items,
          total,
        },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async getOrderDetails(req, res) {
    try {
      const user_id = req.user_id;
      const { order_id } = req.body;

      if (!user_id || !order_id) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      const [order] = await connection.promise().query(
        `SELECT * FROM tbl_order 
         WHERE id = ? AND user_id = ? AND is_active = 1 AND is_deleted = 0`,
        [order_id, user_id]
      );

      if (order.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        };
      }

      const [items] = await connection.promise().query(
        `SELECT oi.quantity, 
                p.name, p.image, p.price 
         FROM tbl_order_items oi 
         JOIN tbl_product p ON p.id = oi.p_id 
         WHERE oi.order_id = ? 
           AND oi.is_active = 1 AND oi.is_deleted = 0 
           AND p.is_active = 1 AND p.is_deleted = 0`,
        [order_id]
      );

      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: {
          order: order[0],
          items,
        },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async getOrderDetailsAdmin(req, res) {
    try {
      const { order_id } = req.body;

      if (!order_id) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      const [order] = await connection.promise().query(
        `SELECT * FROM tbl_order 
         WHERE id = ?  AND is_active = 1 AND is_deleted = 0`,
        [order_id]
      );

      if (order.length === 0) {
        return {
          code: code.NO_DATA_FOUND,
          messages: req.language.no_data_found,
        };
      }

      const [items] = await connection.promise().query(
        `SELECT oi.quantity, 
                p.name, p.image, p.price, p.id
         FROM tbl_order_items oi 
         JOIN tbl_product p ON p.id = oi.p_id 
         WHERE oi.order_id = ? 
           AND oi.is_active = 1 AND oi.is_deleted = 0 
           AND p.is_active = 1 AND p.is_deleted = 0`,
        [order_id]
      );

      return {
        code: code.SUCCESS,
        messages: req.language.data_found,
        data: {
          order: order[0],
          items,
        },
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }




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
      // common.sendEmailOTP("jemmy33.jd@gmail.com",`Welcome test`,Messages.welcome,req);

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
        data: {
          id: id,
          title: data.title,
          content: data.content,
          tags: data.tags,
        }
      }

    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

  async updateOrderStatus(req, res) {
    try {
      let data = {};
      let query = "UPDATE tbl_order SET ? WHERE id = ? and is_active=1 and is_deleted=0";
      const order_id = req.body.order_id;

      if (!order_id) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      data = {
        o_status: req.body.o_status,
      };

      if (Object.values(data).some((value) => value === undefined)) {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      const [updateOrder] = await connection.promise().query(query, [data, order_id]);

      if (updateOrder.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed,
        };
      }

      const [orderDetails] = await connection.promise().query(
        "SELECT * FROM tbl_order WHERE id = ? and is_active=1 and is_deleted=0",
        [order_id]
      );

      return {
        code: code.SUCCESS,
        messages: req.language.success,
        data: orderDetails[0],
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }


  async deleteBlog(req, res) {
    try {
      let query = "UPDATE tbl_blog SET is_deleted = 1 WHERE id = ? and is_active=1";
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

  async deleteProduct(req, res) {
    try {
      let query = "UPDATE tbl_product SET is_deleted = 1 WHERE id = ? and is_active=1";
      const id = req.body.product_id;

      if (id === undefined || id === null || id === "") {
        return {
          code: code.REQUEST_ERROR,
          messages: req.language.missing_param,
        };
      }

      const [result] = await connection.promise().query(query, id);
      if (result.affectedRows === 0) {
        return {
          code: code.OPERATION_FAILED,
          messages: req.language.operation_failed,
        };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.success,
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }




  async logout(req, res) {
    try {
      const id = req.user_id;

      if (!id) {
        return { code: code.REQUEST_ERROR, messages: req.language.missing_param };
      }

      const data = {
        device_token: null,
        device_type: null,
        device_name: null,
        device_model: null,
        os_version: null,
        app_version: null,
        token: null,
      };

      const result = await common.updateDeviceInfo(id, data);

      if (result.affectedRows === 0) {
        return { code: code.NO_DATA_FOUND, messages: req.language.no_data_found };
      }

      const user = await common.getUserInfo(id);

      if (!user || user.length === 0) {
        return { code: code.NO_DATA_FOUND, messages: req.language.no_data_found };
      }

      return {
        code: code.SUCCESS,
        messages: req.language.logout_success,
        data: user[0],
      };
    } catch (err) {
      return {
        code: code.OPERATION_FAILED,
        message: err.message,
      };
    }
  }

}

module.exports = new UserModel();
