const mongoose= require('mongoose');
const ObjectId= mongoose.Schema.Types.ObjectId;

const Schema=mongoose.Schema;
const userSchema= new Schema({
    email:{type: String, unique:true},
    password: String,
    name:String
})

const TodoSchema= new Schema({
    title:String,
    done:Boolean,
    userId:ObjectId   // Reference to the user who created the todo (kind of foreign key)
})

const UserModel= mongoose.model('User', userSchema);
const TodoModel= mongoose.model('Todo', TodoSchema);



// exporting models here so that we can use them /import in other files
module.exports={
    UserModel:UserModel,
    TodoModel:TodoModel
}