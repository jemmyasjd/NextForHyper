const express = require('express')
require('dotenv').config();
const app_routing = require('./modules/app-routing');
const cors = require('cors');

const app = express();
const port = process.env.port || 3000;

// app.use(express.json());
app.use(express.text());
app.use(cors())

app.use(express.urlencoded({ extended: false }));

app.use('/v1/api/image', express.static(__dirname + '/uploads'));
app.use('/',require('./middlewares/validators').extractHeaderLanguage);
app.use('/',require('./middlewares/validators').validateApiKey);
app.use('/',require('./middlewares/validators').validateHeaderToken); 
app.use('/',require('./utilities/common').decodeBody);   


app_routing.v1(app);




app.listen(port,()=>{
    console.log("Server running on port :",port);
})