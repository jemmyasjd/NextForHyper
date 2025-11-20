const { createSlice, createAsyncThunk } = require("@reduxjs/toolkit");
import axios from "axios";


export const getPosts= createAsyncThunk("posts/getPosts", async()=>{
    const res = await axios.get("https://jsonplaceholder.typicode.com/posts")
    return res.data
})

export const getPost = createAsyncThunk("post/getPost", async(id)=>{
    const res = await axios.get(`https://jsonplaceholder.typicode.com/posts/${id}`) 
    return res.data

})

export const deletePost = createAsyncThunk("post/deletePost", async(id)=>{
    await axios.delete(`https://jsonplaceholder.typicode.com/posts/${id}`)
    return id
})

export const createPost = createAsyncThunk("post/createPost", async(data)=>{
    const res = await axios.post("https://jsonplaceholder.typicode.com/posts", data)
    return res.data
})

export const updatePost = createAsyncThunk("post/updatePost", async(data)=>{
    if(data.id<100){
        const res = await axios.put(`https://jsonplaceholder.typicode.com/posts/${data.id}`, data)
        return res.data
    }else{
        const res = await axios.post("https://jsonplaceholder.typicode.com/posts", data)
        return res.data
    }

})

const PostSlice = createSlice({
    name : "post",
    initialState : {
        posts : [],
        error : null,
        post: null,
        loading : false,
    },
    extraReducers :(builder)=> {
        builder.addCase(getPosts.pending, (state, action)=>{
            state.loading = true
        }).addCase(getPosts.fulfilled, (state, action)=>{
            state.loading = false
            state.posts = action.payload
        }).addCase(getPosts.rejected, (state, action)=>{
            state.loading = false
            state.error = action.error.message
        }).addCase(getPost.pending, (state, action)=>{
            state.loading = true
        }).addCase(getPost.fulfilled, (state, action)=>{
            state.loading = false
            state.post = action.payload
        }).addCase(getPost.rejected, (state, action)=>{
            state.loading = false
            state.error = action.error.message
        }).addCase(deletePost.pending, (state, action)=>{
            state.loading = true
        }).addCase(deletePost.fulfilled, (state, action)=>{
            state.loading = false
            state.posts = state.posts.filter((post)=> post.id !== action.payload)
        }).addCase(deletePost.rejected, (state, action)=>{
            state.loading = false
            state.error = action.error.message
        }).addCase(createPost.pending, (state, action)=>{
            state.loading = true
        }).addCase(createPost.fulfilled, (state, action)=>{
            state.loading = false
            state.posts.unshift(action.payload)
        }).addCase(createPost.rejected, (state, action)=>{
            state.loading = false
            state.error = action.error.message
        }).addCase(updatePost.pending, (state, action)=>{
            state.loading = true
        }).addCase(updatePost.fulfilled, (state, action)=>{
            state.loading = false
            const updatedPost = action.payload
            const index = state.posts.findIndex((post)=> post.id === updatedPost.id)
            console.log(index)
            if(index !== -1){
                state.posts[index] = updatedPost
            }else{
                state.posts.unshift(updatedPost)
            }
        }).addCase(updatePost.rejected, (state, action)=>{
            state.loading = false
            state.error = action.error.message
        })
    }
})

export default PostSlice.reducer;
