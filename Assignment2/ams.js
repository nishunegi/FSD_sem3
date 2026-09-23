const EventEmitter=require('events');
const myEmitter=new EventEmitter();
myEmitter.on('login',()=>{
    console.log("Student logged successfully")
});
myEmitter.on('assignment',()=>{
    console.log("Assignment submitted");
});
myEmitter.on('logout',()=>{
    console.log("Student logged out");
});
myEmitter.on('exit',()=>{
    console.log("Exiting application");
});
myEmitter.emit("login");
myEmitter.emit("assignment");
myEmitter.emit("logout");
myEmitter.emit("exit");