import { generate } from 'random-words';
import { publicProcedure, router } from '../trpc';
import { TRPCError } from '@trpc/server';

const wordCount = process.env.WORD_COUNT ? parseInt(process.env.WORD_COUNT) : 500;

const randomWordRouters = router({
    generate: publicProcedure.query(() => {
        try {
            const randomWord = generate({ exactly: wordCount, maxLength: 6});
            if(Array.isArray(randomWord) === false || randomWord === undefined || randomWord === null) {
                throw Error("randomWords did not generate propery. It is either not an array or undefined")
            }
            const words = Array.isArray(randomWord) ? randomWord : [""]
            return words;
        }
        catch(err) {
            console.log(`Server error: ${err}`)
            throw new TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: err instanceof Error ? err.message : "An unknown error occurred"
            })
        }
    })
})

export default randomWordRouters;
