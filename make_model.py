import tensorflow as tf
import tensorflowjs as tfjs

NUM_CLASSES = 11
INPUT = (224, 224, 3)

# Option A: use ImageNet features (better demo if internet is allowed)
try:
    base = tf.keras.applications.MobileNetV2(
        input_shape=INPUT, include_top=False, weights="imagenet"
    )
except Exception:
    # Option B: offline fallback (random init)
    base = tf.keras.applications.MobileNetV2(
        input_shape=INPUT, include_top=False, weights=None
    )

x = tf.keras.layers.GlobalAveragePooling2D()(base.output)
x = tf.keras.layers.Dropout(0.2)(x)
out = tf.keras.layers.Dense(NUM_CLASSES, activation="softmax")(x)
model = tf.keras.Model(base.input, out)
model.compile(optimizer="adam", loss="sparse_categorical_crossentropy")

# Save and convert
model.save("model.keras")
tfjs.converters.convert_keras_model("model.keras", "tfjs_model")
print("Wrote TF.js model to ./tfjs_model (model.json + shards)")