const jwt = require('jsonwebtoken');
const verifyToken =  function(req, res, next){
   const token = req.cookies.token;
   if(!token){
    return res.redirect('/signin')
   }
   
   const decodedToken = jwt.verify(token, process.env.SECRET_KEY);
   
   req.user = decodedToken;
   next();

}

module.exports = {
   verifyToken,
}