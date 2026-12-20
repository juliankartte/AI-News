## Hook
HOST: Generating text with a large language model is slow for a surprisingly simple reason. The model produces one token at a time. Why is that such a problem for the hardware?
EXPERT: For every single token, the GPU has to move all the model weights from memory to the compute units. At small batch sizes, that data movement dominates. The arithmetic units mostly sit around waiting.

## How it works
HOST: And speculative decoding changes that how?
EXPERT: You add a small draft model. It quickly proposes, say, five tokens. Then the large target model checks all five in a single forward pass. Checking five positions costs about the same memory traffic as generating one token.
HOST: But if the small model guesses, don't I get the small model's quality?
EXPERT: No. Each drafted token is accepted with a probability based on how likely the target model finds it, compared with how likely the draft model found it. If a token is rejected, you resample from a corrected distribution. The result follows exactly the same distribution as sampling from the large model alone.

## Trade-offs
HOST: So when does it not pay off?
EXPERT: Two cases. First, when the draft model is often wrong, you throw away most of its proposals. Second, when you serve many requests at once. Large batches already keep the compute units busy, so there is little idle capacity left to exploit.
HOST: Which means it is mostly a latency optimization, not a throughput one.
EXPERT: Exactly. Measure acceptance rate and latency at your real batch size before you commit to it.
